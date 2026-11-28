'use strict';

const categories = {
  all: {name:'전체 상품', sub:{}},
  hair: {name:'헤어', sub:{wash:'세정', style:'스타일링'}},
  skin: {name:'스킨', sub:{clean:'클렌징', moisture:'보습'}},
  makeup: {name:'메이크업', sub:{base:'베이스', lip:'립'}}
};
const audiences = {all:'전체', men:'남성용', women:'여성용', unisex:'공용'};
const products = [
  ['H01','세이지 밸런스 샴푸','hair','wash','unisex',19000,'SAGE WASH','bottle','#d8dfc8','#7a896d','은은한 허브 향을 담은 데일리 샴푸.','두피와 모발에 가볍게 거품을 내어 사용하는 300 mL 샴푸.'],
  ['S03','오트 배리어 크림','skin','moisture','unisex',24000,'OAT CREAM','jar','#ebe0ca','#ddd0a6','오트 컬러의 촉촉한 데일리 크림.','세안 후 스킨케어 마지막 단계에 사용하는 60 mL 크림.'],
  ['M03','로즈 베일 틴트','makeup','lip','women',15000,'ROSE TINT','tube','#ecd0ce','#be827d','차분한 로즈 컬러의 가벼운 립 틴트.','입술 안쪽부터 가볍게 펴 바르는 로즈 베일 4 g.'],
  ['H03','클레이 매트 왁스','hair','style','men',16000,'MATTE CLAY','jar','#c9cec5','#829082','광택을 줄인 매트 스타일링 왁스.','손바닥에 소량 덜어 마른 모발의 결을 잡아주는 70 g 왁스.'],
  ['H02','민트 리셋 샴푸','hair','wash','men',20000,'MINT WASH','bottle','#d4e6e2','#79a49e','민트 향을 더한 산뜻한 세정 루틴.','하루를 마무리할 때 쓰기 좋은 300 mL 샴푸.'],
  ['H04','에어리 웨이브 미스트','hair','style','women',18000,'AIR MIST','bottle','#e1d9eb','#b49fc3','가볍게 분사하는 웨이브 미스트.','머리에서 간격을 두고 분사하여 스타일을 정돈하는 150 mL 미스트.'],
  ['S01','버치 젤 클렌저','skin','clean','men',17000,'BIRCH GEL','tube','#d3ddd1','#96a78f','젤 텍스처의 산뜻한 세안제.','젖은 얼굴에 펴 바른 뒤 미온수로 씻어내는 120 mL 클렌저.'],
  ['S02','밀크 드롭 클렌징 밤','skin','clean','women',23000,'MILK BALM','jar','#e9dcd0','#f1e3ce','부드럽게 녹는 밀크 컬러 클렌징 밤.','마른 얼굴에 마사지한 후 물로 헹구는 75 g 클렌징 밤.'],
  ['S04','워터 리프 세럼','skin','moisture','men',22000,'WATER SERUM','bottle','#d1dee5','#8faab8','가볍게 펴 바르는 수분 세럼.','세안 후 크림을 바르기 전에 사용하는 35 mL 세럼.'],
  ['M01','소프트 포커스 베이스','makeup','base','unisex',21000,'SOFT BASE','tube','#e9dbca','#d1ad8e','얇게 펴 바르는 데일리 베이스.','스킨케어 후 얼굴에 소량을 고르게 펴 바르는 30 mL 베이스.'],
  ['M02','페탈 글로우 쿠션','makeup','base','women',28000,'PETAL GLOW','jar','#ecd9de','#d0a1ac','은은한 광택을 담은 모의 쿠션.','퍼프로 가볍게 두드려 사용하는 13 g 쿠션.'],
  ['M04','시어 데이 립밤','makeup','lip','men',12000,'SHEER BALM','stick','#dddfd4','#aab29c','컬러 없이 가볍게 바르는 립밤.','건조한 입술에 수시로 사용하는 4 g 립밤.']
].map(([id,name,category,sub,audience,price,label,shape,back,pack,tagline,description]) =>
  ({id,name,category,sub,audience,price,label,shape,back,pack,tagline,description}));
const byId = new Map(products.map(product => [product.id, product]));
const money = new Intl.NumberFormat('ko-KR');
const won = value => `${money.format(value)}원`;
const $ = id => document.getElementById(id);
const panel = $('panel');
const grid = $('products');
const cards = new Map(grid ? [...grid.children].map(card => [card.dataset.card,card]) : []);
const requestedCategory = new URLSearchParams(location.search).get('category');
const state = {category:Object.hasOwn(categories,requestedCategory) ? requestedCategory : 'all', sub:'all', audience:'all', search:'', sort:'featured'};
const storageKey = 'aimtoluv-demo-v1';

function selectStorage() {
  for (const key of ['localStorage','sessionStorage']) {
    try {
      const candidate = window[key];
      const probe = storageKey + '-check';
      candidate.setItem(probe,'1');
      candidate.removeItem(probe);
      return candidate;
    } catch { /* Continue with the next storage option. */ }
  }
  return null;
}

const storage = selectStorage();
const cart = new Map();
let member = false;

function restoreCart() {
  let saved = {};
  try { saved = JSON.parse(storage?.getItem(storageKey)) || {}; }
  catch { /* Malformed or unavailable storage starts with an empty cart. */ }
  cart.clear();
  for (const [id,qty] of Object.entries(saved.cart || {})) {
    if (byId.has(id) && Number.isInteger(qty) && qty > 0 && qty <= 99) cart.set(id,qty);
  }
  member = saved.member === true;
  updateCartStatus();
}
let checkout = null;
let toastTimer;
let searchTimer;

function saveSession() {
  try { storage?.setItem(storageKey, JSON.stringify({member,cart:Object.fromEntries(cart)})); }
  catch { /* The current page still works when browser storage is unavailable. */ }
  updateCartStatus();
}

function updateCartStatus() {
  $('cart-count').textContent = [...cart.values()].reduce((total, qty) => total + qty, 0);
  $('member').textContent = member ? '가입 상태' : '모의 회원가입';
}

function track(event, fields = {}) {
  if (fields.ecommerce) window.dataLayer.push({ecommerce:null});
  window.dataLayer.push({event, ...fields});
  const row = document.createElement('li');
  const notes = fields.ecommerce;
  const detail = [notes?.item_list_id || notes?.items?.map(item => item.item_id).join(', '), notes?.transaction_id, notes?.value === undefined ? '' : won(notes.value)].filter(Boolean);
  row.textContent = detail.length ? `${event} · ${detail.join(' · ')}` : event;
  const log = $('event-log');
  log.prepend(row);
  if (log.children.length > 30) log.lastElementChild.remove();
}

function item(product, quantity = 1, index) {
  return {
    item_id:product.id, item_name:product.name, item_brand:'AIMtoLUV',
    item_category:categories[product.category].name, item_category2:categories[product.category].sub[product.sub],
    item_category3:audiences[product.audience], price:product.price, quantity,
    ...(index === undefined ? {} : {index})
  };
}

function listInfo() {
  return {
    item_list_id:[state.category,state.sub,state.audience,state.search ? 'search' : 'browse'].join('_'),
    item_list_name:[categories[state.category].name,categories[state.category].sub[state.sub],state.audience === 'all' ? '' : audiences[state.audience],state.search ? '검색 결과' : ''].filter(Boolean).join(' / ')
  };
}


function chips(options, selected, type) {
  return Object.entries(options).map(([key,label]) => `<button class="chip" data-${type}="${key}" aria-pressed="${key === selected}">${label}</button>`).join('');
}

function renderProducts(record = true) {
  $('shop-title').textContent = categories[state.category].name;
  // Preserve filter nodes so keyboard focus stays on the activated control.
  if (!$('categories').children.length) {
    $('categories').innerHTML = chips(Object.fromEntries(Object.entries(categories).map(([key,value]) => [key,value.name])), state.category, 'category');
    $('audiences').innerHTML = chips(audiences, state.audience, 'audience');
  }
  const subs = $('subcategories');
  if (subs.dataset.category !== state.category) {
    subs.dataset.category = state.category;
    subs.hidden = state.category === 'all';
    subs.innerHTML = subs.hidden ? '' : chips({all:'전체',...categories[state.category].sub}, state.sub, 'sub');
  }
  for (const [id,field] of [['categories','category'],['audiences','audience'],['subcategories','sub']]) {
    for (const button of $(id).children) button.setAttribute('aria-pressed', button.dataset[field] === state[field]);
  }
  const query = state.search.toLowerCase();
  const visible = products.filter(product =>
    (state.category === 'all' || product.category === state.category) &&
    (state.sub === 'all' || product.sub === state.sub) &&
    (state.audience === 'all' || product.audience === state.audience) &&
    `${product.name} ${product.label} ${product.tagline}`.toLowerCase().includes(query));
  if (state.sort !== 'featured') visible.sort((first,second) => (state.sort === 'low' ? 1 : -1) * (first.price - second.price));
  $('result-count').textContent = `${visible.length}개 상품`;
  $('empty').hidden = visible.length > 0;
  const filteredCards = visible.map((product,index) => {
    const card = cards.get(product.id);
    for (const link of card.querySelectorAll('[data-select]')) link.dataset.index = index;
    return card;
  });
  grid.replaceChildren(...filteredCards);
  if (record && visible.length) track('view_item_list',{ecommerce:{...listInfo(),items:visible.map((product,index) => item(product,1,index))}});
}

function cartData() {
  const items = [...cart].map(([id,quantity]) => item(byId.get(id),quantity));
  return {currency:'KRW',value:items.reduce((total, entry) => total + entry.price * entry.quantity, 0),items};
}

function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 2100);
}

function drawPanel(title, body, focusTitle = true) {
  $('panel-content').innerHTML = `<div class="dialog-head"><h2 id="panel-title" tabindex="-1">${title}</h2><button class="close" data-close aria-label="닫기">×</button></div>${body}`;
  if (!panel.open) panel.showModal();
  if (focusTitle) $('panel-title').focus();
}


function changeCart(id, delta) {
  const product = byId.get(id);
  const previous = cart.get(id) || 0;
  const quantity = previous + delta;
  if (!product || quantity < 0 || quantity > 99) return false;
  if (quantity) cart.set(id,quantity); else cart.delete(id);
  saveSession();
  track(delta > 0 ? 'add_to_cart' : 'remove_from_cart',{ecommerce:{currency:'KRW',value:product.price * Math.abs(delta),items:[item(product,Math.abs(delta))]}});
  return true;
}

function openCart(record = true, restoreButton) {
  const data = cartData();
  if (record && data.items.length) track('view_cart',{ecommerce:data});
  const rows = data.items.map(entry => `<li><div><strong>${entry.item_name}</strong><p class="muted">${won(entry.price)} × ${entry.quantity}</p></div><div class="qty"><button data-minus="${entry.item_id}" aria-label="${entry.item_name} 수량 줄이기">−</button><span>${entry.quantity}</span><button data-plus="${entry.item_id}" aria-label="${entry.item_name} 수량 늘리기" ${entry.quantity === 99 ? 'disabled' : ''}>+</button></div></li>`).join('');
  drawPanel('장바구니', rows ? `<ul class="cart-list">${rows}</ul><p class="sum">예상 합계 ${won(data.value)}</p><div class="dialog-footer"><button class="primary" data-checkout>모의 주문하기</button><button class="secondary" data-close>쇼핑 계속하기</button></div>` : '<p class="dialog-copy">장바구니가 비어 있어요.</p><div class="dialog-footer"><button class="secondary" data-close>상품 둘러보기</button></div>', !restoreButton);
  if (restoreButton) ($('panel-content').querySelector(restoreButton + ':not(:disabled)') || $('panel-title')).focus();
}

function openMember() {
  const body = member ? '<p class="dialog-copy">이 브라우저에서 모의 가입을 완료했어요.</p><div class="dialog-footer"><button class="secondary" data-reset-member>실습용 가입 상태 초기화</button></div>' : '<p class="dialog-copy">버튼을 누르면 모의 회원가입을 완료합니다. 개인정보 입력 없이 가입 전환을 실습할 수 있어요.</p><div class="dialog-footer"><button class="primary" data-signup>모의 회원가입 완료</button></div>';
  drawPanel('모의 회원가입',body);
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-select]');
  if (link) {
    const product = byId.get(link.dataset.select);
    track('select_item',{ecommerce:{...listInfo(),items:[item(product,1,Number(link.dataset.index))]}});
    return;
  }
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const action = button.dataset;
  if (action.nav || action.category) {
    const next = action.nav || action.category;
    if (action.nav || next !== state.category) {
      state.category = next;
      state.sub = 'all';
      if (action.nav) {
        state.audience = 'all';
        state.search = $('search').value = '';
        state.sort = $('sort').value = 'featured';
        clearTimeout(searchTimer);
      }
      renderProducts();
    }
    if (action.nav) $('shop-title').focus();
  } else if (action.sub || action.audience) {
    const key = action.sub ? 'sub' : 'audience';
    if (state[key] === action[key]) return;
    state[key] = action[key];
    renderProducts();
  } else if (action.add) {
    if (changeCart(action.add,1)) {
      if (panel.open) openCart(); else toast('장바구니에 담았어요.');
    } else if (panel.open) openCart(); else toast('상품은 최대 99개까지 담을 수 있어요.');
  } else if (button.id === 'cart' || 'cart' in action) {
    openCart();
  } else if (action.plus || action.minus) {
    const id = action.plus || action.minus;
    const type = action.plus ? 'plus' : 'minus';
    if (changeCart(id, action.plus ? 1 : -1)) openCart(false,`[data-${type}="${id}"]`);
  } else if (button.id === 'member') {
    openMember();
  } else if ('signup' in action && !member) {
    member = true;
    saveSession();
    track('sign_up',{method:'demo'});
    openMember();
  } else if ('resetMember' in action) {
    member = false;
    saveSession();
    openMember();
  } else if ('checkout' in action && cart.size) {
    checkout = cartData();
    track('begin_checkout',{ecommerce:checkout});
    drawPanel('모의 주문 확인',`<p class="dialog-copy">합계 ${won(checkout.value)} · 실제 결제 수단이나 배송지 입력 없이 완료할 수 있어요.</p><div class="dialog-footer"><button class="primary" data-purchase>모의 구매 완료</button><button class="secondary" data-cart>장바구니로 돌아가기</button></div>`);
  } else if ('purchase' in action && checkout) {
    const order = checkout;
    checkout = null;
    const transactionId = `AIM-DEMO-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
    cart.clear();
    saveSession();
    track('purchase',{ecommerce:{transaction_id:transactionId,...order}});
    drawPanel('모의 구매 완료',`<p class="dialog-copy">실습용 주문이 완료됐어요.</p><p class="sum">모의 주문 합계 ${won(order.value)}</p><p class="muted" style="overflow-wrap:anywhere">실습 주문번호 ${transactionId}</p><div class="dialog-footer"><button class="secondary" data-close>쇼핑 계속하기</button></div>`);
  } else if ('close' in action) {
    panel.close();
  }
});

panel.addEventListener('close', () => { checkout = null; });
if (grid) {
  $('search').addEventListener('input', event => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const query = event.target.value.trim();
      if (query === state.search) return;
      state.search = query;
      renderProducts();
    }, 220);
  });
  $('sort').addEventListener('change', event => {
    state.sort = event.target.value;
    renderProducts();
  });
  renderProducts();
} else {
  const product = byId.get(document.body.dataset.product);
  if (product) track('view_item',{ecommerce:{currency:'KRW',value:product.price,items:[item(product)]}});
}

restoreCart();
window.addEventListener('pageshow', event => {
  if (event.persisted && storage) {
    restoreCart();
    if (panel.open) panel.close();
  }
});
