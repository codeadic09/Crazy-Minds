(function () {
  'use strict';

  var form = document.getElementById('idea-form');
  var nameInput = document.getElementById('author-name');
  var ideaInput = document.getElementById('idea-text');
  var nameErrorEl = document.getElementById('author-name-error');
  var ideaErrorEl = document.getElementById('idea-text-error');
  var postButton = document.getElementById('post-button');
  var postButtonLabel = document.getElementById('post-button-label');
  var feedEl = document.getElementById('idea-feed');
  var loadingStateEl = document.getElementById('loading-state');
  var emptyStateEl = document.getElementById('empty-state');
  var appErrorEl = document.getElementById('app-error');
  var appErrorTextEl = document.getElementById('app-error-text');
  var confirmationEl = document.getElementById('post-confirmation');
  var confirmationTextEl = document.getElementById('post-confirmation-text');

  var interestModal = document.getElementById('interest-modal');
  var interestStepAsk = document.getElementById('interest-step-ask');
  var interestStepWarning = document.getElementById('interest-step-warning');
  var optionInterestedBtn = document.getElementById('option-interested-btn');
  var optionIdeaOnlyBtn = document.getElementById('option-idea-only-btn');
  var warningKeepIdeaOnlyBtn = document.getElementById('warning-keep-idea-only-btn');
  var warningInterestedBtn = document.getElementById('warning-interested-btn');
  var modalErrorEl = document.getElementById('modal-error');

  var supabaseClient = null;
  var ideas = [];
  var isSubmitting = false;
  var isUpdatingInterest = false;
  var activeIdeaId = null;
  var confirmationTimer = null;
  var realtimeChannel = null;

  function showAppError(message) {
    appErrorTextEl.textContent = message;
    appErrorEl.hidden = false;
  }

  function clearAppError() {
    appErrorTextEl.textContent = '';
    appErrorEl.hidden = true;
  }

  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      inputEl.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function autoResizeTextarea() {
    ideaInput.style.height = 'auto';
    ideaInput.style.height = Math.max(ideaInput.scrollHeight, 108) + 'px';
  }

  function showConfirmation(message) {
    if (confirmationTimer) {
      clearTimeout(confirmationTimer);
    }
    confirmationTextEl.textContent = message;
    confirmationEl.hidden = false;
    confirmationTimer = setTimeout(function () {
      confirmationEl.hidden = true;
    }, 3500);
  }

  function formatRelativeTime(isoString) {
    var timestamp = new Date(isoString).getTime();
    if (Number.isNaN(timestamp)) return '';

    var diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSeconds < 60) return 'Just now';

    var diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return diffMinutes + 'm ago';

    var diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return diffHours + 'h ago';

    var diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return diffDays + 'd ago';

    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric'
    });
  }

  function createStatusBadge(status) {
    var isInterested = status === 'Interested';
    var badge = document.createElement('span');
    badge.className = 'status-badge ' + (isInterested ? 'status-badge-interested' : 'status-badge-idea-only');

    var dot = document.createElement('span');
    dot.className = 'status-dot';
    dot.setAttribute('aria-hidden', 'true');

    var text = document.createElement('span');
    text.textContent = isInterested ? 'Interested' : 'Idea only';

    badge.appendChild(dot);
    badge.appendChild(text);
    return badge;
  }

  function createIdeaCard(idea, animate) {
    var article = document.createElement('article');
    article.className = 'card idea-card' + (animate ? ' animate-enter' : '');
    article.setAttribute('data-idea-id', idea.id);

    var header = document.createElement('header');
    header.className = 'idea-card-header';

    var authorEl = document.createElement('h2');
    authorEl.className = 'idea-author';
    authorEl.textContent = idea.name;

    var timeEl = document.createElement('time');
    timeEl.className = 'idea-time';
    timeEl.setAttribute('datetime', idea.created_at);
    timeEl.setAttribute('title', new Date(idea.created_at).toLocaleString());
    timeEl.textContent = formatRelativeTime(idea.created_at);

    header.appendChild(authorEl);
    header.appendChild(timeEl);

    var bodyEl = document.createElement('p');
    bodyEl.className = 'idea-body';
    bodyEl.textContent = idea.idea;

    var footer = document.createElement('div');
    footer.className = 'idea-card-footer';
    footer.appendChild(createStatusBadge(idea.interest_status));

    article.appendChild(header);
    article.appendChild(bodyEl);
    article.appendChild(footer);
    return article;
  }

  function sortIdeasNewestFirst(list) {
    return list.slice().sort(function (a, b) {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }

  function renderFeed(animateId) {
    loadingStateEl.hidden = true;
    feedEl.innerHTML = '';

    if (!ideas.length) {
      emptyStateEl.hidden = false;
      return;
    }

    emptyStateEl.hidden = true;
    var sorted = sortIdeasNewestFirst(ideas);
    ideas = sorted;

    for (var i = 0; i < sorted.length; i++) {
      var shouldAnimate = Boolean(animateId && sorted[i].id === animateId);
      feedEl.appendChild(createIdeaCard(sorted[i], shouldAnimate));
    }
  }

  function upsertIdea(record, animateIfNew) {
    if (!record || !record.id) return;
    var index = ideas.findIndex(function (item) {
      return item.id === record.id;
    });

    if (index === -1) {
      ideas.unshift(record);
      renderFeed(animateIfNew ? record.id : null);
    } else {
      ideas[index] = record;
      renderFeed(null);
    }
  }

  function removeIdea(id) {
    var next = ideas.filter(function (item) {
      return item.id !== id;
    });
    if (next.length !== ideas.length) {
      ideas = next;
      renderFeed(null);
    }
  }

  function setSubmittingState(submitting) {
    isSubmitting = submitting;
    postButton.disabled = submitting;
    postButtonLabel.textContent = submitting ? 'Posting…' : 'Post Idea';
  }

  function setModalBusy(busy) {
    isUpdatingInterest = busy;
    optionInterestedBtn.disabled = busy;
    optionIdeaOnlyBtn.disabled = busy;
    warningKeepIdeaOnlyBtn.disabled = busy;
    warningInterestedBtn.disabled = busy;
  }

  function openInterestModal(ideaId) {
    activeIdeaId = ideaId;
    modalErrorEl.textContent = '';
    modalErrorEl.hidden = true;
    interestStepAsk.hidden = false;
    interestStepWarning.hidden = true;
    interestModal.setAttribute('aria-labelledby', 'interest-modal-title');
    setModalBusy(false);
    interestModal.hidden = false;
    optionInterestedBtn.focus();
  }

  function showWarningStep() {
    modalErrorEl.textContent = '';
    modalErrorEl.hidden = true;
    interestStepAsk.hidden = true;
    interestStepWarning.hidden = false;
    interestModal.setAttribute('aria-labelledby', 'warning-modal-title');
    warningInterestedBtn.focus();
  }

  function closeInterestModal() {
    interestModal.hidden = true;
    activeIdeaId = null;
    modalErrorEl.textContent = '';
    modalErrorEl.hidden = true;
    setModalBusy(false);
  }

  async function saveInterestSelection(status) {
    if (!activeIdeaId || isUpdatingInterest || !supabaseClient) return;

    setModalBusy(true);
    modalErrorEl.hidden = true;

    try {
      var result = await supabaseClient
        .from('ideas')
        .update({ interest_status: status })
        .eq('id', activeIdeaId)
        .select()
        .single();

      if (result.error) {
        throw result.error;
      }

      upsertIdea(result.data, false);
      closeInterestModal();
      showConfirmation(status === 'Interested' ? 'Saved as Interested.' : 'Saved as Idea only.');
      nameInput.focus();
    } catch (err) {
      modalErrorEl.textContent = 'Could not save your selection. Please try again.';
      modalErrorEl.hidden = false;
      setModalBusy(false);
    }
  }

  async function loadIdeas() {
    if (!supabaseClient) return;

    try {
      var result = await supabaseClient
        .from('ideas')
        .select('id, name, idea, interest_status, created_at')
        .order('created_at', { ascending: false });

      if (result.error) {
        throw result.error;
      }

      clearAppError();
      ideas = Array.isArray(result.data) ? result.data : [];
      renderFeed(null);
    } catch (err) {
      loadingStateEl.hidden = true;
      showAppError('Unable to load ideas right now. Please check your connection or Supabase setup.');
    }
  }

  function subscribeToRealtime() {
    if (!supabaseClient) return;

    if (realtimeChannel) {
      supabaseClient.removeChannel(realtimeChannel);
    }

    realtimeChannel = supabaseClient
      .channel('ideas-live-feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ideas' },
        function (payload) {
          if (payload.eventType === 'INSERT') {
            var alreadyExists = ideas.some(function (item) {
              return item.id === payload.new.id;
            });
            upsertIdea(payload.new, !alreadyExists);
          } else if (payload.eventType === 'UPDATE') {
            upsertIdea(payload.new, false);
          } else if (payload.eventType === 'DELETE' && payload.old) {
            removeIdea(payload.old.id);
          }
        }
      )
      .subscribe();
  }

  function validateForm() {
    var nameValue = nameInput.value.trim();
    var ideaValue = ideaInput.value.trim();
    var firstInvalid = null;

    if (!nameValue) {
      setFieldError(nameInput, nameErrorEl, 'Please enter your name.');
      firstInvalid = nameInput;
    } else {
      setFieldError(nameInput, nameErrorEl, '');
    }

    if (!ideaValue) {
      setFieldError(ideaInput, ideaErrorEl, 'Please enter your idea.');
      if (!firstInvalid) firstInvalid = ideaInput;
    } else {
      setFieldError(ideaInput, ideaErrorEl, '');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return { name: nameValue, idea: ideaValue };
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    var values = validateForm();
    if (!values) return;

    if (!supabaseClient) {
      showAppError('Supabase is not configured. Add your project URL and anon key in config.js.');
      return;
    }

    clearAppError();
    setSubmittingState(true);

    try {
      var result = await supabaseClient
        .from('ideas')
        .insert({
          name: values.name,
          idea: values.idea,
          interest_status: 'Idea only'
        })
        .select('id, name, idea, interest_status, created_at')
        .single();

      if (result.error) {
        throw result.error;
      }

      upsertIdea(result.data, true);
      nameInput.value = '';
      ideaInput.value = '';
      ideaInput.style.height = 'auto';
      setFieldError(nameInput, nameErrorEl, '');
      setFieldError(ideaInput, ideaErrorEl, '');

      openInterestModal(result.data.id);
    } catch (err) {
      showAppError('Could not post your idea. Please try again.');
    } finally {
      setSubmittingState(false);
    }
  }

  function initSupabase() {
    var cfg = window.CRAZYMINDS_CONFIG || {};
    var url = typeof cfg.SUPABASE_URL === 'string' ? cfg.SUPABASE_URL.trim() : '';
    var anonKey = typeof cfg.SUPABASE_ANON_KEY === 'string' ? cfg.SUPABASE_ANON_KEY.trim() : '';

    if (!url || !anonKey) {
      loadingStateEl.hidden = true;
      emptyStateEl.hidden = false;
      postButton.disabled = true;
      showAppError('Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_ANON_KEY in config.js.');
      return false;
    }

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      loadingStateEl.hidden = true;
      postButton.disabled = true;
      showAppError('Supabase client failed to load. Please refresh the page.');
      return false;
    }

    supabaseClient = window.supabase.createClient(url, anonKey);
    return true;
  }

  // Event listeners
  nameInput.addEventListener('input', function () {
    if (nameInput.value.trim()) {
      setFieldError(nameInput, nameErrorEl, '');
    }
  });

  ideaInput.addEventListener('input', function () {
    autoResizeTextarea();
    if (ideaInput.value.trim()) {
      setFieldError(ideaInput, ideaErrorEl, '');
    }
  });

  form.addEventListener('submit', handleFormSubmit);

  optionInterestedBtn.addEventListener('click', function () {
    saveInterestSelection('Interested');
  });

  optionIdeaOnlyBtn.addEventListener('click', function () {
    showWarningStep();
  });

  warningKeepIdeaOnlyBtn.addEventListener('click', function () {
    saveInterestSelection('Idea only');
  });

  warningInterestedBtn.addEventListener('click', function () {
    saveInterestSelection('Interested');
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !interestModal.hidden && !isUpdatingInterest) {
      saveInterestSelection('Idea only');
    }
  });

  // Refresh relative timestamps every minute
  setInterval(function () {
    var timeNodes = feedEl.querySelectorAll('time[datetime]');
    for (var i = 0; i < timeNodes.length; i++) {
      var iso = timeNodes[i].getAttribute('datetime');
      if (iso) {
        timeNodes[i].textContent = formatRelativeTime(iso);
      }
    }
  }, 60000);

  // Sync feed when returning to tab on mobile or desktop
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && supabaseClient) {
      loadIdeas();
    }
  });

  // Boot
  if (initSupabase()) {
    loadIdeas();
    subscribeToRealtime();
  }
})();
