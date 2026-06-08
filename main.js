// Main site JS: menu toggle and image fallback
document.addEventListener('DOMContentLoaded', function(){
  const btn = document.querySelector('.menu-toggle');
  const menu = document.getElementById('primary-menu');
  if(btn && menu){
    btn.addEventListener('click',()=>{
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      menu.classList.toggle('open');
    });
  }

  // Image fallback: try to load pikachu.png, on error switch to svg if available
  const img = document.querySelector('.pikachu');
  if(img){
    img.addEventListener('error', ()=>{
      // fallback to svg
      img.src = 'pikachu.svg';
    });
  }

  // Back to top
  const back = document.getElementById('backToTop');
  if(back){
    back.addEventListener('click', ()=>{
      window.scrollTo({top:0,behavior:'smooth'});
    });
    // show/hide based on scroll
    const toggle = ()=>{
      if(window.scrollY>300) back.style.opacity=1; else back.style.opacity=0; 
    };
    back.style.transition='opacity 220ms'; back.style.opacity=0;
    window.addEventListener('scroll', toggle);
    toggle();
  }

  // Shopping cart logic
  const CART_KEY = 'pikachu_cart_v1';
  const cartButton = document.getElementById('cartButton');
  const cartCountEl = document.getElementById('cartCount');
  const cartModal = document.getElementById('cartModal');
  const closeCart = document.getElementById('closeCart');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const clearCartBtn = document.getElementById('clearCart');

  function loadCart(){
    try{const raw = localStorage.getItem(CART_KEY); return raw?JSON.parse(raw):[] }catch(e){return[]}
  }
  function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

  function updateCount(){ const cart=loadCart(); const qty=cart.reduce((s,i)=>s+i.qty,0); if(cartCountEl) cartCountEl.textContent=qty; }

  function renderCart(){ const cart=loadCart(); if(!cartItemsEl) return; cartItemsEl.innerHTML=''; let total=0; if(cart.length===0){cartItemsEl.innerHTML='<p>Your cart is empty.</p>'} else{
      cart.forEach(item=>{
        total+= item.qty * item.price;
        const div=document.createElement('div'); div.className='cart-item';
        div.innerHTML = `<img src="${item.image}" alt="${item.name}"><div class="meta"><strong>${item.name}</strong><div class="qty">Qty: ${item.qty} × ₹${item.price}</div></div><div><button data-id="${item.id}" class="remove">Remove</button></div>`;
        cartItemsEl.appendChild(div);
      });
    }
    if(cartTotalEl) cartTotalEl.textContent = '₹' + total;
    // attach remove handlers
    cartItemsEl.querySelectorAll('.remove').forEach(btn=>btn.addEventListener('click',e=>{
      const id=btn.getAttribute('data-id'); removeFromCart(id);
    }));
  }

  function addToCart(product){ const cart=loadCart(); const found=cart.find(i=>i.id===product.id); if(found){found.qty+=1}else{cart.push({...product,qty:1})} saveCart(cart); updateCount(); renderCart();
    // auto-open cart and pulse cart button
    if(cartModal) cartModal.setAttribute('aria-hidden','false');
    if(cartButton){ cartButton.classList.add('pulse'); setTimeout(()=>cartButton.classList.remove('pulse'),800); }
  }

  function removeFromCart(id){ let cart=loadCart(); cart=cart.filter(i=>i.id!==id); saveCart(cart); updateCount(); renderCart(); }

  function clearCart(){ localStorage.removeItem(CART_KEY); updateCount(); renderCart(); }

  // wire add-to-cart buttons
  document.querySelectorAll('.add-to-cart').forEach(btn=>{
    btn.addEventListener('click', e=>{
      const art = btn.closest('.product');
      const id = art.getAttribute('data-id');
      const name = art.getAttribute('data-name');
      const price = Number(art.getAttribute('data-price'))||0;
      const img = art.querySelector('img')?.getAttribute('src')||'pikachu.png';
      addToCart({id,name,price,image:img});
      // small visual feedback
      btn.textContent='Added'; setTimeout(()=>btn.textContent='Add to Cart',900);
    });
  });

  if(cartButton){ cartButton.addEventListener('click', ()=>{ if(cartModal) cartModal.setAttribute('aria-hidden','false'); renderCart(); }); }
  if(closeCart){ closeCart.addEventListener('click', ()=>{ if(cartModal) cartModal.setAttribute('aria-hidden','true'); }); }
  if(clearCartBtn){ clearCartBtn.addEventListener('click', ()=>{ clearCart(); }); }

  // initialize
  updateCount(); renderCart();
});
