const $ = (selector, root = document) => root.querySelector(selector);

const menu = $('#menu');
const header = $('.header');
function updateHeader() {
  header.classList.toggle('compact', window.scrollY > 32);
}
updateHeader();
window.addEventListener('scroll', updateHeader, {passive:true});
function setMenu(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
document.addEventListener('click', (event) => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(max-width: 800px)').addEventListener('change', () => setMenu(false));

const services = {
  ai: {
    intro: 'Start with one task your team repeats every day. We design AI tools around the information they already use, with human review at the points that matter.',
    examples: ['Internal search with links to original sources', 'Document extraction and request routing', 'Model evaluation with examples from your workflow']
  },
  saas: {
    intro: 'We design and build web applications for teams and customers, from the first onboarding screen through the tools you need to run the product.',
    examples: ['Product design and working prototypes', 'Shared workspaces with roles and permissions', 'Subscription billing and third-party integrations']
  },
  data: {
    intro: 'Start with a decision your team needs to make. We connect the relevant systems, agree on the metrics, and make the answers easy to explore.',
    examples: ['Data pipelines with checks for missing records', 'Dashboards for product and operations teams', 'Trend reports and alerts for unusual changes']
  }
};
const dialog = $('#service-details');
for (const button of document.querySelectorAll('[data-service]')) {
  button.addEventListener('click', () => {
    const service = services[button.dataset.service];
    const article = button.closest('article');
    $('#service-title').textContent = $('h2', article).textContent;
    $('.service-img', dialog).src = $('img', article).src;
    $('.service-intro', dialog).textContent = service.intro;
    $('ul', dialog).replaceChildren(...service.examples.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
$('#close-details').addEventListener('click', () => dialog.close());
$('.button', dialog).addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

const tabs = [...document.querySelectorAll('[role=tab]')];
function chooseTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => chooseTab(tab));
  tab.addEventListener('keydown', (event) => {
    const keys = {ArrowUp:index - 1, ArrowDown:index + 1, Home:0, End:tabs.length - 1};
    if (!(event.key in keys)) return;
    event.preventDefault();
    const target = tabs[(keys[event.key] + tabs.length) % tabs.length];
    chooseTab(target);
    target.focus();
  });
});

const bengaluru = new Intl.DateTimeFormat('en-US', {
  hour:'numeric', minute:'2-digit', hour12:true, timeZone:'Asia/Kolkata'
});
function refreshTime() {
  $('#local-time').textContent = bengaluru.format(new Date()) + ' IST';
}
refreshTime();
setInterval(refreshTime, 15000);
$('#year').textContent = new Date().getFullYear();

let copyTimer;
$('#copy-email').addEventListener('click', async () => {
  const address = $('.contact-line a');
  const status = $('.copy-status');
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(address.textContent);
    status.textContent = 'Email address copied';
    $('#copy-email use').setAttribute('href', '#done');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Email selected. Use your device’s Copy command.';
  }
  copyTimer = setTimeout(() => {
    status.textContent = '';
    $('#copy-email use').setAttribute('href', '#copy');
  }, 3000);
});
