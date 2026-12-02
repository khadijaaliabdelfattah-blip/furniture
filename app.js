const products = [
  {id:1,name:"Sunday Stoneware Mug",category:"Ceramics",price:32,rating:4.9,reviews:48,tag:"Bestseller",description:"A softly rounded, hand-finished mug made for the first quiet sip of the day.",color:"Oat",stock:true,image:"photo-1514228742587-6b1558fcca3d",alt:"Handmade ceramic mug on a wooden table"},
  {id:2,name:"The Everyday Serving Bowl",category:"Ceramics",price:58,rating:4.8,reviews:36,tag:"",description:"A generous, versatile bowl that brings a little ceremony to everyday meals.",color:"Chalk",stock:true,image:"photo-1578749556568-bc2c40e68b61",alt:"Minimal ceramic serving bowl"},
  {id:3,name:"Linen Table Runner",category:"Textiles",price:68,rating:4.9,reviews:27,tag:"New",description:"Washed European flax linen, woven with a lovely natural texture and drape.",color:"Natural",stock:true,image:"photo-1600210492486-724fe5c67fb0",alt:"Neutral linen textiles in a calm dining room"},
  {id:4,name:"Sculptural Bud Vase",category:"Ceramics",price:44,rating:4.7,reviews:19,tag:"",description:"A small sculptural moment, just right for a single stem or simply as it is.",color:"Sand",stock:true,image:"photo-1578500494198-246f612d3b3d",alt:"Sculptural handmade vase"},
  {id:5,name:"Slow Morning Candle",category:"Scent",price:38,rating:4.8,reviews:54,tag:"Bestseller",description:"A grounding blend of cedar, soft fig, and a hint of warm amber. Poured by hand.",color:"Cedar & Fig",stock:true,image:"photo-1602874801007-bd458bb1b8b6",alt:"A lit candle in a minimalist home"},
  {id:6,name:"Everyday Cotton Throw",category:"Textiles",price:124,rating:4.9,reviews:22,tag:"",description:"A breathable, all-season layer with a softly fringed edge and timeless weave.",color:"Flax",stock:false,image:"photo-1600210491369-e753d80a41f3",alt:"Soft neutral throw draped over a sofa"},
  {id:7,name:"Ridge Stoneware Pitcher",category:"Ceramics",price:72,rating:4.8,reviews:31,tag:"New",description:"An easy-pour pitcher with a tactile ridged glaze, equally lovely with or without flowers.",color:"Moss",stock:true,image:"photo-1572119865084-43c285814d63",alt:"Handmade stoneware pitcher"},
  {id:8,name:"Soft Form Cushion Cover",category:"Textiles",price:54,rating:4.6,reviews:18,tag:"",description:"Relaxed, textural cotton with an understated envelope closure. Insert sold separately.",color:"Clay",stock:true,image:"photo-1584100936595-c0654b55a2e2",alt:"Textured neutral cushion on a sofa"},
  {id:9,name:"Quiet Hours Room Mist",category:"Scent",price:29,rating:4.7,reviews:41,tag:"",description:"A fresh, airy mist of hinoki, bergamot, and wild herbs for the softer parts of your day.",color:"Hinoki",stock:true,image:"photo-1608571423902-eed4a5ad8108",alt:"Botanical fragrance on a shelf"},
  {id:10,name:"Little Ritual Incense Set",category:"Scent",price:46,rating:4.9,reviews:16,tag:"New",description:"A considered set of slow-burning incense and a hand-shaped ceramic holder.",color:"Sandalwood",stock:true,image:"photo-1603006905003-be475563bc59",alt:"Incense and ceramics for a quiet ritual"},
  {id:11,name:"Arc Oak Serving Board",category:"Living",price:86,rating:4.8,reviews:24,tag:"",description:"Solid sustainably sourced oak, shaped with a gentle curve for serving or display.",color:"Oak",stock:true,image:"photo-1603199506016-b9a594b593c0",alt:"Wooden serving board on a kitchen counter"},
  {id:12,name:"Handwoven Market Basket",category:"Living",price:78,rating:4.7,reviews:29,tag:"Bestseller",description:"An everyday catch-all, woven from natural seagrass by a small family workshop.",color:"Natural",stock:true,image:"photo-1593085260707-5377ba37f868",alt:"Handwoven natural basket"}
];
const photo = (id, width=700) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
const load = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
let cart = load("hf-cart", []);
let wishlist = load("hf-wishlist", []);
let orders = load("hf-orders", []);
let currentProduct = products[0];
let activeTab = "description";
let galleryIndex = 0;
let shopFilters = {category:"All",max:150,rating:0,stock:false};
let sortOrder = "featured";
let toastTimer;
const app = document.querySelector("#app");
const drawer = document.querySelector("#cart-drawer");
const overlay = document.querySelector("#overlay");
const money = amount => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(amount);
const stars = rating => `<span class="stars" aria-label="${rating} out of 5 stars">★★★★★</span>`;
const persist = () => { localStorage.setItem("hf-cart",JSON.stringify(cart)); localStorage.setItem("hf-wishlist",JSON.stringify(wishlist)); updateHeader(); };
const findProduct = id => products.find(product => product.id === Number(id));
const cartQuantity = () => cart.reduce((total,item) => total + item.quantity,0);
const subtotal = () => cart.reduce((total,item) => total + findProduct(item.id).price * item.quantity,0);

function updateHeader(){
  document.querySelector("#cart-count").textContent=cartQuantity();
  document.querySelector("#wishlist-count").textContent=wishlist.length;
  document.querySelector("#wishlist-count").classList.toggle("visible",wishlist.length>0);
}
function notify(message){
  const toast=document.querySelector("#toast");
  toast.textContent=message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),2500);
}
function card(product){
  return `<article class="product-card">
    <div class="product-image">
      <a class="product-image-link" href="#product/${product.id}" aria-label="View ${product.name}">
      <img src="${photo(product.image)}" alt="${product.alt}" loading="lazy"><img class="product-secondary" src="${photo(products[product.id%products.length].image)}" alt="" loading="lazy">
      </a>${product.tag?`<span class="product-tag">${product.tag}</span>`:""}
      <button class="heart-button ${wishlist.includes(product.id)?"is-saved":""}" data-wish="${product.id}" aria-label="${wishlist.includes(product.id)?"Remove from":"Add to"} wishlist" aria-pressed="${wishlist.includes(product.id)}">♡</button>
    </div>
    <div class="product-card-info"><div class="product-card-top"><a href="#product/${product.id}" class="product-name">${product.name}</a><span class="product-price">${money(product.price)}</span></div>
      <div class="product-rating">${stars(product.rating)} <span>${product.rating} (${product.reviews})</span></div>
      <button class="quick-add" data-add="${product.id}" ${product.stock?"":"disabled"}>${product.stock?"Quick add":"Out of stock"} <span aria-hidden="true">+</span></button>
    </div>
  </article>`;
}
function renderHome(){
  app.innerHTML=`<section class="hero">
    <img class="hero-image" src="${photo("photo-1616486338812-3dadae4b4ace",1900)}" alt="Sunlit, thoughtfully styled living room">
    <div class="hero-shade"></div><div class="hero-content"><span class="eyebrow light-eyebrow">A home to come back to</span><h1>Make room<br>for <em>feeling.</em></h1><p>Thoughtful objects, made slowly. For the everyday moments that make a life.</p><a class="button button-light" href="#shop">Explore the collection <span>↗</span></a></div>
    <div class="hero-caption">Small batch. Made to stay.</div><div class="hero-index">01 <span>—</span> 03</div>
  </section>
  <section class="section category-section"><div class="section-heading"><div><span class="eyebrow">Find your feeling</span><h2>Considered, for every corner.</h2></div><a class="text-link" href="#shop">Explore all <span>↗</span></a></div>
    <div class="category-grid">${[
      ["Ceramics","photo-1578749556568-bc2c40e68b61","Shape your slow"],
      ["Textiles","photo-1600210492486-724fe5c67fb0","Soft things, softer days"],
      ["Scent","photo-1602874801007-bd458bb1b8b6","A breath of calm"],
      ["Living","photo-1603199506016-b9a594b593c0","Made to gather"]
    ].map(([name,image,sub])=>`<a href="#shop?category=${name}" class="category-card"><img src="${photo(image,800)}" alt="${name} for a thoughtful home" loading="lazy"><span class="category-overlay"><span>${sub}</span><strong>${name} <i>↗</i></strong></span></a>`).join("")}</div>
  </section>
  <section class="section bestseller-section"><div class="section-heading"><div><span class="eyebrow">The much-loved ones</span><h2>Made it into your everyday.</h2></div><a class="text-link" href="#shop">Shop all objects <span>↗</span></a></div><div class="product-grid">${products.filter(p=>p.tag==="Bestseller").concat(products.filter(p=>p.id===2||p.id===4)).map(card).join("")}</div></section>
  <section class="promise-bar"><div><span class="promise-icon">✳</span><strong>Free shipping</strong><small>On orders over $100</small></div><div><span class="promise-icon">⌑</span><strong>Secure checkout</strong><small>Protected, always</small></div><div><span class="promise-icon">↺</span><strong>Easy returns</strong><small>30 days to decide</small></div><div><span class="promise-icon">♡</span><strong>24/7 support</strong><small>Here whenever you need</small></div></section>
  <section class="editorial"><img src="${photo("photo-1618221195710-dd6b41faaea6",1300)}" alt="Warm, natural textures in a peaceful home" loading="lazy"><div class="editorial-copy"><span class="eyebrow">A softer way of living</span><h2>Less, but with<br><em>more meaning.</em></h2><p>We believe the things we live with should feel as good as the life we build around them. Thoughtful materials, considered forms, and the hands behind every piece.</p><a class="text-link" href="#about">A little about us <span>↗</span></a></div></section>
  <section class="newsletter"><span class="eyebrow">A note from us</span><h2>A little more slow in your inbox.</h2><p>New things, small rituals, and 10% off your first order. Only the good stuff.</p><form class="newsletter-form"><label class="sr-only" for="newsletter-email">Your email address</label><input id="newsletter-email" type="email" placeholder="Your email address" required><button type="submit" aria-label="Subscribe">Join us <span>↗</span></button></form><small>By subscribing, you agree to our very occasional emails. Unsubscribe whenever.</small></section>`;
}
function renderShop(){
  const filtersOpen=document.querySelector(".filters-open")!==null;
  const params=new URLSearchParams(location.hash.split("?")[1]||"");
  if(params.has("category"))shopFilters.category=params.get("category");
  if(params.get("sort")==="new")sortOrder="new";
  const matching=products.filter(p=>(shopFilters.category==="All"||p.category===shopFilters.category)&&p.price<=shopFilters.max&&p.rating>=shopFilters.rating&&(!shopFilters.stock||p.stock));
  const sorted=[...matching];
  if(sortOrder==="low")sorted.sort((a,b)=>a.price-b.price);
  if(sortOrder==="high")sorted.sort((a,b)=>b.price-a.price);
  if(sortOrder==="rated")sorted.sort((a,b)=>b.rating-a.rating);
  if(sortOrder==="new")sorted.sort((a,b)=>Number(b.tag==="New")-Number(a.tag==="New"));
  app.innerHTML=`<div class="shop-page"><div class="breadcrumbs"><a href="#home">Home</a><span>/</span><span>Shop</span></div>
    <div class="shop-title"><span class="eyebrow">The collection</span><h1>Objects for <em>slower living.</em></h1><p>Useful, beautiful, and made to be part of your everyday.</p></div>
    <div class="shop-layout"><aside class="filters" id="filters"><div class="filter-heading"><h2>Filter by</h2><button class="filter-close" id="filter-close" aria-label="Close filters">×</button></div>
      <div class="filter-group"><h3>Category</h3>${["All","Ceramics","Textiles","Scent","Living"].map(cat=>`<label class="radio-row"><input type="radio" name="category" value="${cat}" ${shopFilters.category===cat?"checked":""}><span>${cat}</span><small>${cat==="All"?products.length:products.filter(p=>p.category===cat).length}</small></label>`).join("")}</div>
      <div class="filter-group"><h3>Price range</h3><div class="range-label"><span>$0</span><span>Up to ${money(shopFilters.max)}</span></div><input id="price-range" type="range" min="20" max="150" step="1" value="${shopFilters.max}" aria-label="Maximum price"></div>
      <div class="filter-group"><h3>Customer rating</h3>${[4.5,4,3].map(rate=>`<label class="radio-row"><input type="radio" name="rating" value="${rate}" ${shopFilters.rating===rate?"checked":""}><span>${stars(rate)} & up</span></label>`).join("")}</div>
      <label class="stock-toggle"><span>In stock only</span><input id="stock-toggle" type="checkbox" ${shopFilters.stock?"checked":""}><span class="toggle-track"></span></label>
      <button class="clear-filters" id="clear-filters">Clear all filters</button>
    </aside><div class="shop-main"><div class="shop-toolbar"><button class="filter-open" id="filter-open">☷ <span>Filters</span></button><span class="result-count">${matching.length} thoughtful ${matching.length===1?"find":"finds"}</span><label class="sort-label">Sort by <select id="sort-select" aria-label="Sort products"><option value="featured" ${sortOrder==="featured"?"selected":""}>Featured</option><option value="new" ${sortOrder==="new"?"selected":""}>New arrivals</option><option value="low" ${sortOrder==="low"?"selected":""}>Price: low to high</option><option value="high" ${sortOrder==="high"?"selected":""}>Price: high to low</option><option value="rated" ${sortOrder==="rated"?"selected":""}>Top rated</option></select></label></div>
      ${sorted.length?`<div class="product-grid shop-products">${sorted.map(card).join("")}</div>`:`<div class="empty-state"><span>✳</span><h2>No finds just yet.</h2><p>Try easing up on a filter to see what turns up.</p><button class="button button-dark" id="clear-empty">Clear filters</button></div>`}</div></div></div>`;
  if(filtersOpen)document.querySelector("#filters").classList.add("filters-open");
  document.querySelectorAll('input[name="category"]').forEach(el=>el.addEventListener("change",()=>{shopFilters.category=el.value;renderShop();}));
  document.querySelectorAll('input[name="rating"]').forEach(el=>el.addEventListener("change",()=>{shopFilters.rating=Number(el.value);renderShop();}));
  document.querySelector("#price-range").addEventListener("input",e=>{shopFilters.max=Number(e.target.value);document.querySelector(".range-label span:last-child").textContent=`Up to ${money(shopFilters.max)}`;});
  document.querySelector("#price-range").addEventListener("change",renderShop);
  document.querySelector("#stock-toggle").addEventListener("change",e=>{shopFilters.stock=e.target.checked;renderShop();});
  document.querySelector("#sort-select").addEventListener("change",e=>{sortOrder=e.target.value;renderShop();});
  document.querySelector("#clear-filters").addEventListener("click",resetFilters);
  document.querySelector("#clear-empty")?.addEventListener("click",resetFilters);
  document.querySelector("#filter-open").addEventListener("click",()=>{document.querySelector("#filters").classList.add("filters-open");overlay.hidden=false;});
  document.querySelector("#filter-close").addEventListener("click",closeFilters);
}
function resetFilters(){shopFilters={category:"All",max:150,rating:0,stock:false};sortOrder="featured";renderShop();}
function closeFilters(){document.querySelector("#filters")?.classList.remove("filters-open");if(!drawer.classList.contains("open"))overlay.hidden=true;}
function renderProduct(id){
  currentProduct=findProduct(id)||products[0];galleryIndex=0;
  const p=currentProduct;
  let selectedColor=p.color;
  const colorOptions=Array.from(new Set([p.color,...(p.category==="Ceramics"?["Chalk","Moss"]:p.category==="Textiles"?["Natural","Clay"]:["Cedar","Hinoki"])]));
  const swatchColor=color=>({Oat:"#c9bdaa",Chalk:"#e7e4dc",Moss:"#777d65",Natural:"#cdbda7",Clay:"#ae7865",Cedar:"#78604a",Hinoki:"#a6aa92",Sand:"#d1c0a5",Oak:"#a97b4e"})[color]||"#c9bdaa";
  const gallery=[p.image,products[(p.id)%products.length].image,products[(p.id+4)%products.length].image];
  app.innerHTML=`<div class="pdp-page"><div class="breadcrumbs"><a href="#home">Home</a><span>/</span><a href="#shop">Shop</a><span>/</span><span>${p.name}</span></div>
    <div class="pdp-grid"><div class="gallery"><div class="gallery-main"><img id="gallery-main-img" src="${photo(gallery[0],1100)}" alt="${p.alt}">${p.tag?`<span class="product-tag">${p.tag}</span>`:""}</div><div class="gallery-thumbs">${gallery.map((image,index)=>`<button class="gallery-thumb ${index===0?"active":""}" data-gallery="${index}" aria-label="View product image ${index+1}"><img src="${photo(image,250)}" alt="" loading="lazy"></button>`).join("")}</div></div>
    <div class="pdp-info"><span class="eyebrow">${p.category} / made with intention</span><h1>${p.name}</h1><div class="pdp-rating">${stars(p.rating)} <span>${p.rating} · <a href="#reviews">${p.reviews} reviews</a></span></div><p class="pdp-price">${money(p.price)}</p><p class="pdp-description">${p.description} Thoughtfully crafted in small batches, each one has its own gentle character.</p>
      <div class="variant-label">Colour <strong id="selected-color">${selectedColor}</strong></div><div class="color-options" role="group" aria-label="Choose a colour">${colorOptions.map((color,index)=>`<button type="button" class="color-chip ${index===0?"selected":""}" data-color="${color}" aria-label="Select ${color}" aria-pressed="${index===0}"><span style="--swatch:${swatchColor(color)}"></span>${color}</button>`).join("")}</div>
      <div class="quantity-label">Quantity</div><div class="quantity-control"><button data-qty="-1" aria-label="Decrease quantity">−</button><span id="pdp-quantity">1</span><button data-qty="1" aria-label="Increase quantity">+</button></div>
      <button class="button button-dark pdp-add" id="pdp-add" ${p.stock?"":"disabled"}>${p.stock?"Add to bag — "+money(p.price):"Currently out of stock"}</button><button class="button button-outline buy-now" id="buy-now" ${p.stock?"":"disabled"}>Buy it now</button>
      <div class="pdp-reassurance"><span>✳ Thoughtfully made in small batches</span><span>↺ Easy, considered returns within 30 days</span><span>⌑ Free shipping on orders over $100</span></div>
      <button class="pdp-wishlist" data-wish="${p.id}" aria-pressed="${wishlist.includes(p.id)}">${wishlist.includes(p.id)?"♥":"♡"} <span>${wishlist.includes(p.id)?"Saved to your wishlist":"Add to wishlist"}</span></button>
    </div></div>
    <section class="product-details"><div class="detail-tabs" role="tablist">${[["description","The details"],["specifications","Materials & care"],["shipping","Shipping & returns"],["reviews","Kind words ("+p.reviews+")"]].map(([key,label])=>`<button role="tab" data-tab="${key}" aria-selected="${activeTab===key}">${label}</button>`).join("")}</div><div class="tab-content" role="tabpanel">${tabContent(p)}</div></section>
    <section class="related-products"><div class="section-heading"><div><span class="eyebrow">Good together</span><h2>More to make yourself at home.</h2></div></div><div class="product-grid">${products.filter(item=>item.id!==p.id).slice(0,4).map(card).join("")}</div></section></div>`;
  document.querySelectorAll("[data-gallery]").forEach(button=>button.addEventListener("click",()=>{galleryIndex=Number(button.dataset.gallery);document.querySelector("#gallery-main-img").src=photo(gallery[galleryIndex],1100);document.querySelectorAll(".gallery-thumb").forEach((thumb,i)=>thumb.classList.toggle("active",i===galleryIndex));}));
  let quantity=1;
  document.querySelectorAll("[data-qty]").forEach(button=>button.addEventListener("click",()=>{quantity=Math.max(1,quantity+Number(button.dataset.qty));document.querySelector("#pdp-quantity").textContent=quantity;document.querySelector("#pdp-add").textContent=`Add to bag — ${money(p.price*quantity)}`;}));
  document.querySelectorAll("[data-color]").forEach(button=>button.addEventListener("click",()=>{selectedColor=button.dataset.color;document.querySelector("#selected-color").textContent=selectedColor;document.querySelectorAll("[data-color]").forEach(option=>{option.classList.toggle("selected",option===button);option.setAttribute("aria-pressed",option===button);});}));
  document.querySelector("#pdp-add").addEventListener("click",()=>{addToCart(p.id,quantity,true,selectedColor);});
  document.querySelector("#buy-now").addEventListener("click",()=>{addToCart(p.id,quantity,false,selectedColor);location.hash="#checkout";});
  document.querySelectorAll("[data-tab]").forEach(button=>button.addEventListener("click",()=>{activeTab=button.dataset.tab;document.querySelectorAll("[data-tab]").forEach(tab=>tab.setAttribute("aria-selected",tab===button));document.querySelector(".tab-content").innerHTML=tabContent(p);}));
}
function tabContent(p){
  if(activeTab==="specifications")return `<p>Made slowly and finished by hand, using considered materials chosen to age beautifully.</p><ul><li>Material: ${p.category==="Ceramics"?"Stoneware clay with a food-safe glaze":p.category==="Textiles"?"100% European flax linen":"Responsibly sourced natural materials"}</li><li>Colour: ${p.color}</li><li>Made in small batches</li><li>Each piece is unique; subtle variations are part of its story.</li></ul>`;
  if(activeTab==="shipping")return `<p>We pack every order with care and send it on its way within 2–3 business days. Shipping is on us for orders over $100.</p><p>Changed your mind? Return unused items in their original packaging within 30 days. We believe in making it easy.</p>`;
  if(activeTab==="reviews")return `<div class="review-summary">${stars(p.rating)} <strong>${p.rating} out of 5</strong><span>Based on ${p.reviews} thoughtful reviews</span></div><blockquote>“Just the right amount of special for an ordinary Tuesday. The quality is beautiful, too.”<cite>— A happy homebody</cite></blockquote>`;
  return `<p>${p.description} Designed to feel at home wherever you place it, this is a piece made to be reached for, enjoyed, and lived with for years to come.</p><p>Every detail has been considered. Nothing more than it needs to be, and nothing less than it should.</p>`;
}
function addToCart(id,quantity=1,open=true,color){
  const product=findProduct(id);if(!product||!product.stock){notify("This piece is currently out of stock.");return;}
  const variant=color||product.color;
  const existing=cart.find(item=>item.id===product.id&&(item.color||product.color)===variant);
  if(existing)existing.quantity+=quantity;else cart.push({id:product.id,quantity,color:variant});
  persist();notify(`${product.name} added to your bag.`);
  if(open)openCart();
}
function renderCart(){
  drawer.innerHTML=`<div class="drawer-header"><div><span class="eyebrow">A good choice</span><h2>Your bag <span>(${cartQuantity()})</span></h2></div><button class="drawer-close" id="cart-close" aria-label="Close shopping bag">×</button></div>
  ${cart.length?`<div class="cart-items">${cart.map(item=>{const p=findProduct(item.id),color=item.color||p.color;return `<article class="cart-item"><a href="#product/${p.id}" class="cart-item-img"><img src="${photo(p.image,260)}" alt="${p.alt}"></a><div class="cart-item-info"><a href="#product/${p.id}" class="cart-item-name">${p.name}</a><span class="cart-variant">${color} · ${p.category}</span><div class="cart-item-bottom"><div class="mini-quantity"><button data-cart-qty="${p.id}" data-color="${color}" data-change="-1" aria-label="Decrease ${p.name} quantity">−</button><span>${item.quantity}</span><button data-cart-qty="${p.id}" data-color="${color}" data-change="1" aria-label="Increase ${p.name} quantity">+</button></div><strong>${money(p.price*item.quantity)}</strong></div><button class="remove-item" data-remove="${p.id}" data-color="${color}">Remove</button></div></article>`;}).join("")}</div>
  <div class="drawer-footer"><div class="shipping-note">${subtotal()>=100?"✳ Lovely — your shipping is on us.":`You’re ${money(100-subtotal())} away from free shipping.`}</div><div class="subtotal-row"><span>Subtotal</span><strong>${money(subtotal())}</strong></div><small>Shipping and any applicable taxes calculated at checkout.</small><a class="button button-dark checkout-button" href="#checkout">Continue to checkout <span>↗</span></a><button class="continue-shopping" id="continue-shopping">Keep looking around</button></div>`
  :`<div class="cart-empty"><span>♡</span><h3>Room for something lovely.</h3><p>Your bag is taking a quiet moment. Go find something to bring home.</p><a class="button button-dark" href="#shop">Explore the collection <span>↗</span></a></div>`}`;
  document.querySelector("#cart-close").addEventListener("click",closeCart);
  document.querySelector("#continue-shopping")?.addEventListener("click",closeCart);
  document.querySelectorAll("[data-cart-qty]").forEach(button=>button.addEventListener("click",()=>{const item=cart.find(i=>i.id===Number(button.dataset.cartQty)&&(i.color||findProduct(i.id).color)===button.dataset.color);item.quantity+=Number(button.dataset.change);if(item.quantity<1)cart=cart.filter(i=>i!==item);persist();renderCart();}));
  document.querySelectorAll("[data-remove]").forEach(button=>button.addEventListener("click",()=>{cart=cart.filter(i=>i.id!==Number(button.dataset.remove)||(i.color||findProduct(i.id).color)!==button.dataset.color);persist();renderCart();}));
}
function openCart(){renderCart();drawer.classList.add("open");drawer.setAttribute("aria-hidden","false");overlay.hidden=false;document.body.classList.add("no-scroll");}
function closeCart(){drawer.classList.remove("open");drawer.setAttribute("aria-hidden","true");document.body.classList.remove("no-scroll");if(!document.querySelector(".filters-open"))overlay.hidden=true;}
function renderCheckout(){
  let promoApplied=false;
  app.innerHTML=`<div class="checkout-page"><div class="breadcrumbs"><a href="#home">Home</a><span>/</span><span>Checkout</span></div><div class="checkout-title"><span class="eyebrow">Almost yours</span><h1>Let's make it <em>official.</em></h1></div><div class="checkout-grid"><form class="checkout-form" id="checkout-form"><section class="checkout-section"><div class="checkout-section-title"><span>01</span><h2>Where should we send it?</h2></div><div class="form-grid"><label>First name<input name="firstName" required autocomplete="given-name" placeholder="First name"></label><label>Last name<input name="lastName" required autocomplete="family-name" placeholder="Last name"></label><label class="full-field">Email address<input name="email" type="email" required autocomplete="email" placeholder="you@example.com"></label><label class="full-field">Street address<input name="address" required autocomplete="street-address" placeholder="Street and number"></label><label>City<input name="city" required autocomplete="address-level2" placeholder="Your city"></label><label>ZIP code<input name="zip" required autocomplete="postal-code" placeholder="00000"></label><label class="full-field">Country<select name="country" required><option value="">Select a country</option><option>United States</option><option>Canada</option><option>United Kingdom</option><option>Australia</option></select></label></div></section>
  <section class="checkout-section"><div class="checkout-section-title"><span>02</span><h2>Choose your delivery</h2></div><label class="delivery-option"><input type="radio" name="delivery" value="standard" checked><span><strong>Thoughtful standard</strong><small>3–5 business days · free over $100</small></span><b>${subtotal()>=100?"Free":"$8"}</b></label><label class="delivery-option"><input type="radio" name="delivery" value="express"><span><strong>A little sooner</strong><small>1–2 business days</small></span><b>$18</b></label></section>
  <section class="checkout-section"><div class="checkout-section-title"><span>03</span><h2>Payment, made easy</h2></div><label class="full-field payment-label">Card number<input name="card" inputmode="numeric" autocomplete="cc-number" pattern="[0-9 ]{12,23}" required placeholder="1234  5678  9012  3456"></label><div class="form-grid payment-extra"><label>Expiry date<input name="expiry" required placeholder="MM / YY" autocomplete="cc-exp"></label><label>Security code<input name="cvv" inputmode="numeric" required pattern="[0-9]{3,4}" placeholder="CVV" autocomplete="cc-csc"></label></div><p class="secure-note">⌑ Your details are protected with secure, encrypted checkout.</p></section><button class="button button-dark place-order" type="submit">Place your order <span>↗</span></button><p class="checkout-terms">By placing your order, you agree to our terms and privacy policy.</p></form>
  <aside class="order-summary"><h2>Your thoughtful finds <span>${cartQuantity()}</span></h2>${cart.length?cart.map(item=>{const p=findProduct(item.id);return `<div class="summary-item"><div class="summary-img"><img src="${photo(p.image,220)}" alt="${p.alt}"><span>${item.quantity}</span></div><div><strong>${p.name}</strong><small>${item.color||p.color}</small></div><b>${money(p.price*item.quantity)}</b></div>`;}).join(""):`<p class="summary-empty">Your bag is looking for a little something. <a href="#shop">Find a favorite ↗</a></p>`}
  <form class="promo-form" id="promo-form"><label class="sr-only" for="promo-code">Gift or discount code</label><input id="promo-code" placeholder="Gift or discount code"><button type="submit">Apply</button></form><div class="summary-totals"><div><span>Subtotal</span><span>${money(subtotal())}</span></div><div><span>Shipping</span><span class="shipping-cost">${subtotal()>=100?"Free":"$8"}</span></div><div class="discount-row" hidden><span>Welcome discount</span><span>−$10</span></div><div class="summary-total"><strong>Total</strong><strong class="total-cost">${money(subtotal()+(subtotal()>=100?0:8))}</strong></div></div><p class="checkout-aside-note">✳ Every order is packed with care, just for you.</p></aside></div></div>`;
  const deliveryCost=()=>document.querySelector('input[name="delivery"]:checked').value==="express"?18:(subtotal()>=100?0:8);
  document.querySelector("#checkout-form").addEventListener("submit",e=>{e.preventDefault();if(!cart.length){notify("Your bag is empty — let's find something lovely.");return;}const form=e.currentTarget;if(!form.reportValidity())return;orders.unshift({date:new Intl.DateTimeFormat("en-US",{dateStyle:"medium"}).format(new Date()),items:cart.map(item=>({id:item.id,quantity:item.quantity,color:item.color})),total:Math.max(0,subtotal()+deliveryCost()-(promoApplied?10:0))});localStorage.setItem("hf-orders",JSON.stringify(orders));cart=[];persist();renderSuccess();window.scrollTo(0,0);});
  document.querySelector("#promo-form").addEventListener("submit",e=>{e.preventDefault();if(document.querySelector("#promo-code").value.trim().toUpperCase()==="SLOW10"){promoApplied=true;document.querySelector(".discount-row").hidden=false;document.querySelector(".total-cost").textContent=money(Math.max(0,subtotal()+deliveryCost()-10));notify("A little something off — code applied.");}else notify("That code didn't work. Try SLOW10 for a welcome treat.");});
  document.querySelectorAll('input[name="delivery"]').forEach(input=>input.addEventListener("change",()=>{const cost=deliveryCost();document.querySelector(".shipping-cost").textContent=cost===0?"Free":money(cost);document.querySelector(".total-cost").textContent=money(Math.max(0,subtotal()+cost-(promoApplied?10:0)));}));
}
function renderSuccess(){
  app.innerHTML=`<section class="success-page"><span class="success-mark">✓</span><span class="eyebrow">A good thing is on its way</span><h1>Thank you for<br><em>making room.</em></h1><p>Your order is in, and we’re getting it ready with care. You’ll receive a note in your inbox shortly.</p><a href="#shop" class="button button-dark">Keep exploring <span>↗</span></a><a href="#account" class="text-link">View your orders</a></section>`;
}
function renderWishlist(){
  const saved=wishlist.map(findProduct).filter(Boolean);
  app.innerHTML=`<div class="account-page"><div class="breadcrumbs"><a href="#home">Home</a><span>/</span><span>Your saved things</span></div><div class="account-title"><span class="eyebrow">Kept close</span><h1>Your <em>favorites.</em></h1><p>A little list of things you love, saved for whenever you're ready.</p></div>${saved.length?`<div class="product-grid">${saved.map(card).join("")}</div>`:`<div class="empty-state"><span>♡</span><h2>Nothing saved just yet.</h2><p>Tap the little heart on anything that feels like you.</p><a class="button button-dark" href="#shop">Browse the collection</a></div>`}</div>`;
}
function renderAccount(){
  let signup=false;
  app.innerHTML=`<div class="account-page"><div class="breadcrumbs"><a href="#home">Home</a><span>/</span><span>Your account</span></div><div class="account-title"><span class="eyebrow">A place of your own</span><h1>Your <em>little corner.</em></h1></div><div class="account-grid"><section class="account-card"><span class="eyebrow">Welcome back</span><h2 class="account-form-title">Sign in and make yourself at home.</h2><p>Keep track of orders and save the things you love.</p><form id="account-form"><label>Email address<input name="email" type="email" required placeholder="you@example.com"></label><label>Password<input name="password" type="password" required minlength="4" placeholder="At least 4 characters"></label><button class="button button-dark account-submit" type="submit">Sign in <span>↗</span></button></form><button class="account-mode-toggle" type="button">New here? <span>Create an account</span></button><small class="account-help">A demo account is ready — any email and password will do.</small></section><section class="account-card account-dashboard"><span class="eyebrow">Your account</span><h2>All the good things, in one place.</h2><a href="#wishlist" class="dashboard-link"><span>♡</span><span><strong>Saved favorites</strong><small>${wishlist.length} ${wishlist.length===1?"piece":"pieces"} tucked away</small></span><i>↗</i></a><div class="dashboard-link"><span>↺</span><span><strong>Order history</strong><small>${orders.length?orders.map(order=>`${order.date} · ${money(order.total)}`).join(" · "):"Your thoughtful purchases will appear here"}</small></span></div>${orders.length?`<div class="order-history">${orders.map(order=>`<div class="order-history-row"><span>${order.items.reduce((total,item)=>total+item.quantity,0)} ${order.items.reduce((total,item)=>total+item.quantity,0)===1?"piece":"pieces"} · ${order.items.map(item=>findProduct(item.id)?.name||"Object").join(", ")}</span><strong>${money(order.total)}</strong></div>`).join("")}</div>`:""}<a href="#checkout" class="dashboard-link"><span>⌑</span><span><strong>Shipping details</strong><small>Ready when you are</small></span><i>↗</i></a></section></div></div>`;
  document.querySelector("#account-form").addEventListener("submit",e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;notify(signup?"Your account is ready. Welcome in.":"Welcome back — you're signed in.");});
  document.querySelector(".account-mode-toggle").addEventListener("click",event=>{signup=!signup;document.querySelector(".account-form-title").textContent=signup?"A little more you, all in one place.":"Sign in and make yourself at home.";document.querySelector(".account-submit").innerHTML=signup?"Create account <span>↗</span>":"Sign in <span>↗</span>";event.currentTarget.innerHTML=signup?"Already have an account? <span>Sign in</span>":"New here? <span>Create an account</span>";});
}
function renderAbout(){
  app.innerHTML=`<section class="about-hero"><img src="${photo("photo-1618221195710-dd6b41faaea6",1500)}" alt="A quiet home, filled with natural light"><div><span class="eyebrow light-eyebrow">Our story</span><h1>Make less.<br>Make it <em>matter.</em></h1></div></section><section class="about-copy"><span class="eyebrow">A slower kind of home</span><h2>We believe the everyday<br>deserves a little <em>thought.</em></h2><p>Hearth & Form began with a simple feeling: the things we keep close should make life feel a little more like our own. So we set out to find the makers, materials, and quiet forms that earn their place — and stay there.</p><p>Everything here is made in small batches, with natural materials and a little patience. Not more things. Just the right things.</p><a class="button button-dark" href="#shop">Find your something <span>↗</span></a></section><section class="about-values"><div><span>01</span><h3>Made with intention</h3><p>We work with independent makers who care about every detail.</p></div><div><span>02</span><h3>Materials that feel right</h3><p>Natural, honest materials that soften and get better with time.</p></div><div><span>03</span><h3>Less, but better</h3><p>Considered pieces you'll reach for again and again.</p></div></section>`;
}
function renderContact(){
  app.innerHTML=`<div class="contact-page"><div><span class="eyebrow">We're here for you</span><h1>Let's have a <em>chat.</em></h1><p>Questions about a piece, your order, or just want to say hello? Our small team would love to hear from you.</p><div class="contact-detail"><span>✉</span><div><strong>Write us a note</strong><a href="mailto:hello@hearthandform.com">hello@hearthandform.com</a></div></div><div class="contact-detail"><span>◷</span><div><strong>When we're around</strong><small>Monday–Friday, 9am–5pm ET</small></div></div></div><form class="contact-form" id="contact-form"><label>Your name<input name="name" required placeholder="What should we call you?"></label><label>Your email<input name="email" type="email" required placeholder="you@example.com"></label><label>What's on your mind?<textarea name="message" rows="5" required placeholder="Tell us a little more..."></textarea></label><button class="button button-dark">Send a note <span>↗</span></button></form></div>`;
  document.querySelector("#contact-form").addEventListener("submit",e=>{e.preventDefault();if(e.currentTarget.reportValidity()){e.currentTarget.reset();notify("Your note is on its way. We'll be in touch.");}});
}
function renderFooter(){
  document.querySelector("#footer").innerHTML=`<div class="footer-main"><div class="footer-brand"><a class="wordmark footer-wordmark" href="#home"><span class="wordmark-mark">h<span>·</span>f</span><span class="wordmark-name">hearth <i>&</i> form</span></a><p>Thoughtful objects for<br>slower, softer living.</p><div class="social-links"><a href="https://instagram.com" aria-label="Instagram">ig</a><a href="https://pinterest.com" aria-label="Pinterest">p</a><a href="https://facebook.com" aria-label="Facebook">f</a></div></div><div class="footer-links"><div><h3>Find your thing</h3><a href="#shop">Shop everything</a><a href="#shop?category=Ceramics">Ceramics</a><a href="#shop?category=Textiles">Textiles</a><a href="#shop?category=Scent">Scent & rituals</a></div><div><h3>A little about us</h3><a href="#about">Our story</a><a href="#contact">Get in touch</a><a href="#account">Your account</a><a href="#wishlist">Saved favorites</a></div><div class="footer-news"><h3>A softer kind of inbox.</h3><p>New things, small rituals, 10% off your first order.</p><form class="footer-subscribe"><label class="sr-only" for="footer-email">Email address</label><input id="footer-email" type="email" placeholder="Your email address" required><button aria-label="Subscribe">↗</button></form></div></div></div><div class="footer-bottom"><span>© 2025 Hearth & Form. Made with intention.</span><span>Privacy&nbsp;&nbsp; · &nbsp;&nbsp;Terms&nbsp;&nbsp; · &nbsp;&nbsp;Shipping & returns</span><span class="payment-badges">VISA&nbsp; · &nbsp;MC&nbsp; · &nbsp;AMEX&nbsp; · &nbsp;APPLE PAY</span></div>`;
  document.querySelectorAll(".footer-subscribe").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();if(e.currentTarget.reportValidity()){e.currentTarget.reset();notify("You're on the list. Welcome in.");}}));
}
function render(){
  const route=location.hash.slice(1)||"home", [routePage,arg]=route.split("/"), [page]=routePage.split("?");
  document.querySelectorAll("[data-nav]").forEach(link=>link.classList.toggle("active",link.dataset.nav===page||(page==="product"&&link.dataset.nav==="shop")||(page==="shop"&&link.dataset.nav==="new"&&location.hash.includes("sort=new"))));
  if(page==="shop")renderShop();else if(page==="product")renderProduct(arg);else if(page==="checkout")renderCheckout();else if(page==="wishlist")renderWishlist();else if(page==="account")renderAccount();else if(page==="about")renderAbout();else if(page==="contact")renderContact();else renderHome();
  document.querySelector("#main-nav").classList.remove("nav-open");document.querySelector("#mobile-menu-button").setAttribute("aria-expanded","false");
  window.scrollTo(0,0);
}
document.addEventListener("click",event=>{
  const add=event.target.closest("[data-add]");if(add){event.preventDefault();addToCart(add.dataset.add);return;}
  const wish=event.target.closest("[data-wish]");if(wish){event.preventDefault();const id=Number(wish.dataset.wish);if(wishlist.includes(id)){wishlist=wishlist.filter(item=>item!==id);notify("Removed from your saved things.");}else{wishlist.push(id);notify("Tucked away in your favorites.");}persist();wish.classList.toggle("is-saved",wishlist.includes(id));wish.setAttribute("aria-pressed",wishlist.includes(id));if(location.hash==="#wishlist")renderWishlist();if(wish.closest(".pdp-wishlist")){wish.innerHTML=`${wishlist.includes(id)?"♥":"♡"} <span>${wishlist.includes(id)?"Saved to your wishlist":"Add to wishlist"}</span>`;}return;}
  const link=event.target.closest('a[href^="#"]');if(link&&link.getAttribute("href").includes("?")){const [path,query]=link.getAttribute("href").slice(1).split("?");if(path==="shop"){event.preventDefault();location.hash="#shop";setTimeout(()=>{const params=new URLSearchParams(query);if(params.has("category"))shopFilters.category=params.get("category");if(params.has("sort"))sortOrder=params.get("sort");renderShop();},0);}}
});
window.addEventListener("hashchange",()=>{closeCart();closeFilters();render();});
document.querySelector("#cart-header").addEventListener("click",openCart);
document.querySelector("#wishlist-header").addEventListener("click",()=>location.hash="#wishlist");
document.querySelector("#account-header").addEventListener("click",()=>location.hash="#account");
document.querySelector("#mobile-menu-button").addEventListener("click",event=>{const nav=document.querySelector("#main-nav");const open=nav.classList.toggle("nav-open");event.currentTarget.setAttribute("aria-expanded",open);});
overlay.addEventListener("click",()=>{closeCart();closeFilters();overlay.hidden=true;});
document.addEventListener("keydown",event=>{if(event.key==="Escape"){closeCart();closeFilters();document.querySelector("#site-search").blur();document.querySelector("#search-results").classList.remove("open");}});
const search=document.querySelector("#site-search"), searchResults=document.querySelector("#search-results");
search.addEventListener("input",()=>{
  const term=search.value.trim().toLowerCase();
  if(!term){searchResults.classList.remove("open");searchResults.innerHTML="";return;}
  const matches=products.filter(p=>`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(term)).slice(0,5);
  searchResults.innerHTML=matches.length?matches.map(p=>`<a href="#product/${p.id}" class="search-result" role="option"><img src="${photo(p.image,150)}" alt=""><span><strong>${p.name}</strong><small>${p.category}</small></span><b>${money(p.price)}</b></a>`).join(""):`<p class="no-search-results">No quiet little finds for “${term}”.</p>`;
  searchResults.classList.add("open");
});
search.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();location.hash="#shop";shopFilters.category="All";searchResults.classList.remove("open");}});
document.addEventListener("click",event=>{if(!event.target.closest(".search-wrap"))searchResults.classList.remove("open");});
document.addEventListener("submit",event=>{if(event.target.matches(".newsletter-form")){event.preventDefault();if(event.target.reportValidity()){event.target.reset();notify("You're on the list. Welcome in.");}}});
renderFooter();updateHeader();render();
