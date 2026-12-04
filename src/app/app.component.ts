import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UiLibraryComponent } from './shared/components/ui-library/ui-library.component';

@Component({selector:'app-root',standalone:true,imports:[CommonModule,FormsModule,UiLibraryComponent],templateUrl:'./app.component.html'})
export class AppComponent implements OnInit, OnDestroy {
 page=localStorage.getItem('mhm-page')||'inicio'; token=localStorage.getItem('mhm-token')||''; user:any=JSON.parse(localStorage.getItem('mhm-user')||'null'); toast=''; busy=false;
 products:any[]=[]; categories:any[]=[]; employees:any[]=[]; purchases:any[]=[]; sales:any[]=[]; cart:any[]=[]; selectedProduct:any=null; selectedProductColor:any=null;
 search=''; brandFilter='Todas'; categoryFilter='Todas'; sort='name'; activeTab=''; useFilter='Todas'; colorFilter='Todas'; minPrice=''; maxPrice=''; minCapacity='';
 showBackpackAdvisor=false; advisorUse=''; advisorCapacity=''; advisorBudget=''; selectedProductImageIndex=0; productImageZoom=false;
 reportStartDate=''; reportEndDate='';
 email='admin@mhmstore.pe'; password='Admin123*';
 loginVideos=['/videos/login/11760015-uhd_4096_2160_30fps.mp4','/videos/login/12259480_3840_2160_25fps.mp4','/videos/login/14776390_3840_2160_30fps.mp4','/videos/login/17741852-uhd_2160_3840_24fps.mp4','/videos/login/20453025-uhd_3840_2160_30fps.mp4']; activeLoginVideo=0;
 slides=[
  {image:'/images/banner-inicio-1.jpg',alt:'Hasta 20% de descuento en productos seleccionados'},
  {image:'/images/banner-inicio-2.jpg',alt:'Colección Amara: compra mochila y maleta y obtén un cupón de 15% adicional'},
  {image:'/images/banner-inicio-3.jpg',alt:'MHM-Store: mochilas que te acompañan en cada plan'}
 ]; activeSlide=0; cartOpen=false; cartCount=0; private carouselTimer:any; scrollProgress=0; aboutSpread=150;
 catalogCategoryGroups=[
  {name:'Mochilas',brands:['Cormelin','Romayty','Transit','Nomu','Porta','Cross','Bobo','Matt Mill','CAT']},
  {name:'Maletas de viaje',brands:['Romayty','Transit','Nomu','Cross','Vivaldi']},
  {name:'Carteras',brands:['Ardilla Roja','AthenaBag','KiraFox','Unibella']},
  {name:'Bolsos',brands:['Bobo','Veiking','Volker']}
 ];
 brands=[
  {name:'Ardilla Roja',image:'/images/brands/ardilla-roja.jpg'},{name:'AthenaBag',image:'/images/brands/athenabag.png'},{name:'KiraFox',image:'/images/brands/kirafox.png'},{name:'Unibella',image:'/images/brands/unibella.png'},
  {name:'Bobo',image:'/images/brands/bobo.png'},{name:'Veiking',image:'/images/brands/veiking.png'},{name:'Volker',image:'/images/brands/volker.png'},{name:'Cormelin',image:'/images/brands/cormelin.png'},
  {name:'Romayty',image:'/images/brands/romayty.png'},{name:'Transit',image:'/images/brands/transit.jpg'},{name:'Nomu',image:'/images/brands/nomu.png'},
  {name:'Porta',image:'/images/brands/porta.jpg'},{name:'Cross',image:'/images/brands/cross.png'},{name:'Matt Mill',image:'/images/brands/mattmill.png'},{name:'CAT',image:'/images/brands/cat.png'},{name:'Vivaldi',image:'/images/brands/vivaldi.jpg'}
 ];
 productForm:any={name:'',brand:'',category_id:'',description:'',price:0,cost:0,stock:0,colors:'',color_variants:[],gallery_images:[],sku:'',use_case:'',capacity_liters:0,dimensions:'',weight_kg:0,laptop_size:0,material:'',water_resistant:''}; productFile:File|null=null; editingProduct:any=null;
 categoryName=''; categoryDescription=''; employeeForm:any={name:'',email:'',password:'',confirmPassword:'',role:'trabajador',permissions:{sales:true,stock:true,products:false,reports:false,employees:false}}; editingEmployee:any=null;
 purchaseForm:any={brand:'',supplier:'',date:new Date().toISOString().slice(0,10),detail:'',status:'Recibido'}; purchaseLines:any[]=[{product_id:'',quantity:1,unit_cost:0}];
 saleForm:any={customer_name:'',document_type:'boleta',payment_method:'Efectivo'}; saleItems:any[]=[];
 private keys={products:'mhm-products',categories:'mhm-categories',employees:'mhm-employees',purchases:'mhm-purchases',sales:'mhm-sales'}; private productImagesDb:Promise<IDBDatabase>|null=null;
 constructor(){}
 ngOnInit(){this.seedData();this.loadPublic();this.refreshCartCount();this.onWindowResize();this.carouselTimer=setInterval(()=>this.nextSlide(),10000);if(this.page.startsWith('admin')||['productos-admin','producto-form','trabajadores','trabajador-form','compras','ventas','categorias','almacen','reportes'].includes(this.page)){if(this.isLogged)this.loadAdmin();else this.go('login');}}
 ngOnDestroy(){clearInterval(this.carouselTimer)}
 @HostListener('document:click',['$event']) onDocumentClick(event:MouseEvent){const target=event.target as HTMLElement|null;if(target&&!target.closest('.category-menu'))this.closeCategoryMenu()}
 @HostListener('window:scroll') onWindowScroll(){const section=document.getElementById('conocenos');if(!section)return;const top=section.getBoundingClientRect().top;const start=window.innerHeight*.78;const end=-section.getBoundingClientRect().height*.18;this.scrollProgress=Math.min(1,Math.max(0,(start-top)/(start-end)))}
 @HostListener('window:resize') onWindowResize(){this.aboutSpread=Math.min(100,Math.max(55,window.innerWidth*.08))}
 nextSlide(){this.activeSlide=(this.activeSlide+1)%this.slides.length}
 nextLoginVideo(){this.activeLoginVideo=(this.activeLoginVideo+1)%this.loginVideos.length}
 prevSlide(){this.activeSlide=(this.activeSlide+this.slides.length-1)%this.slides.length}
 refreshCartCount(){try{this.cart=JSON.parse(localStorage.getItem('mhm-store-cart')||'[]')}catch{this.cart=[]}this.cartCount=this.cart.reduce((n,x)=>n+Number(x.quantity||0),0)}
 addToCart(p:any){const item=this.cart.find(x=>x.id===p.id);if(item)item.quantity++;else this.cart.push({...p,quantity:1});localStorage.setItem('mhm-store-cart',JSON.stringify(this.cart));this.refreshCartCount();this.notify(`${p.name} agregado al carrito`)}
 changeCartQty(p:any,delta:number){p.quantity+=delta;if(p.quantity<1)this.cart=this.cart.filter(x=>x.id!==p.id);localStorage.setItem('mhm-store-cart',JSON.stringify(this.cart));this.refreshCartCount()}
 get cartTotal(){return this.cart.reduce((n,x)=>n+Number(x.price)*Number(x.quantity),0)}
 closeCategoryMenu(){document.querySelectorAll('details.category-menu[open]').forEach(menu=>menu.removeAttribute('open'))}
 scrollToSection(id:string){this.closeCategoryMenu();if(this.page!=='inicio'){this.go('inicio');window.setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}),0);return;}document.getElementById(id)?.scrollIntoView({behavior:'smooth'})}
 private read(key:string):any[]{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
 private write(key:string,value:any[]){localStorage.setItem(key,JSON.stringify(value))}
 private seedData(){
  if(!localStorage.getItem(this.keys.categories))this.write(this.keys.categories,[{id:1,name:'Urbana',description:'Diseños cómodos para todos los días.'},{id:2,name:'Viaje',description:'Espacio y resistencia para viajar.'},{id:3,name:'Aventura',description:'Preparadas para explorar.'}]);
  if(!localStorage.getItem(this.keys.products))this.write(this.keys.products,[
   {id:1,name:'Mochila Urbana Classic',brand:'MHM',category_id:1,category_name:'Urbana',category:'Urbana',description:'Mochila cómoda para uso diario.',price:129.90,cost:65,stock:18,colors:'Negro, beige',sku:'MHM-URB-001',image_url:'https://images.unsplash.com/photo-1622560480654-d96214fdc887?auto=format&fit=crop&w=900&q=85'},
   {id:2,name:'Mochila de Viaje Explorer',brand:'MHM',category_id:2,category_name:'Viaje',category:'Viaje',description:'Espaciosa y resistente para viajes.',price:189.90,cost:95,stock:24,colors:'Negro, gris',sku:'MHM-VIA-002',image_url:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85'},
   {id:3,name:'Mochila Adventure Pro',brand:'MHM',category_id:3,category_name:'Aventura',category:'Aventura',description:'Diseñada para actividades al aire libre.',price:249.90,cost:130,stock:12,colors:'Verde, negro',sku:'MHM-ADV-003',image_url:'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=900&q=85'},
   {id:4,name:'Mochila Minimal Beige',brand:'MHM',category_id:1,category_name:'Urbana',category:'Urbana',description:'Diseño minimalista y ligero.',price:99.90,cost:48,stock:31,colors:'Beige',sku:'MHM-URB-004',image_url:'https://images.unsplash.com/photo-1581605405669-fan4b7d1e9a0?auto=format&fit=crop&w=900&q=85'},
   {id:5,name:'Mochila Trekking 40L',brand:'MHM',category_id:3,category_name:'Aventura',category:'Aventura',description:'Capacidad amplia para trekking.',price:279.90,cost:145,stock:9,colors:'Gris, verde',sku:'MHM-ADV-005',image_url:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85'},
   {id:6,name:'Mochila Daily Compact',brand:'MHM',category_id:1,category_name:'Urbana',category:'Urbana',description:'Compacta para llevar lo esencial.',price:89.90,cost:42,stock:15,colors:'Negro, rosa',sku:'MHM-URB-006',image_url:'https://images.unsplash.com/photo-1546938576-6e6a64f317cc?auto=format&fit=crop&w=900&q=85'}
  ]);
  if(!localStorage.getItem(this.keys.employees))this.write(this.keys.employees,[{id:1,name:'Administrador MHM',email:'admin@mhmstore.pe',password:'Admin123*',role:'admin',permissions:{sales:true,stock:true,products:true,reports:true,employees:true},active:true,created_at:new Date().toISOString()}]);
  for(const k of [this.keys.purchases,this.keys.sales])if(!localStorage.getItem(k))this.write(k,[]);
 }
 get isLogged(){return !!this.token&&!!this.user}
 get isAdmin(){return this.user?.role==='admin'}
 get catalogCategoryNames(){return this.catalogCategoryGroups.map(group=>group.name)}
 get catalogUses(){return ['Estudio','Trabajo','Viaje','Aventura','Uso diario']}
 get catalogBrandNames(){return [...new Set([...this.brands.map(brand=>brand.name),...this.products.map(product=>String(product.brand||'').trim()).filter(Boolean)])].sort((a,b)=>a.localeCompare(b))}
 get catalogColors(){return [...new Set(this.products.flatMap(product=>[...(product.color_variants||[]).map((variant:any)=>variant.name),...String(product.colors||'').split(',')].map((color:string)=>String(color||'').trim()).filter(Boolean)))].sort((a,b)=>a.localeCompare(b))}
 categoriesForBrand(brand:string){const mapped=this.catalogCategoryGroups.filter(group=>group.brands.some(name=>this.sameCatalogValue(name,brand))).map(group=>group.name);return mapped.length?mapped:[...new Set(this.products.filter(product=>this.sameCatalogValue(product.brand,brand)).map(product=>product.catalog_category).filter(Boolean))]}
 get categoriesForCurrentBrand(){return this.brandFilter==='Todas'?this.catalogCategoryNames:this.categoriesForBrand(this.brandFilter)}
 get categoriesForProductBrand(){if(!String(this.productForm.brand||'').trim())return this.catalogCategoryNames;const mapped=this.categoriesForBrand(this.productForm.brand);return mapped.length?mapped:this.catalogCategoryNames}
 sameCatalogValue(a:string,b:string){return this.catalogSearchValue(a)===this.catalogSearchValue(b)}
 private catalogSearchValue(value:any){return String(value||'').trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
 productUses(product:any){const values=Array.isArray(product.use_case)?product.use_case:String(product.use_case||'').split(',');if(values.some((value:string)=>String(value).trim()))return values.map((value:string)=>this.catalogSearchValue(value));const text=this.catalogSearchValue(`${product.name||''} ${product.description||''} ${product.catalog_category||''}`);const inferred:string[]=[];if(text.includes('viaje')||text.includes('maleta'))inferred.push('viaje');if(text.includes('trekking')||text.includes('aventura'))inferred.push('aventura');if(text.includes('trabajo')||text.includes('laptop')||text.includes('ejecutiv'))inferred.push('trabajo');if(text.includes('estudio')||text.includes('universidad')||text.includes('colegio'))inferred.push('estudio');if(text.includes('urbana')||text.includes('diario')||text.includes('compacta'))inferred.push('uso diario');return [...new Set(inferred)]}
 get filteredProducts(){const term=this.catalogSearchValue(this.search);const hasMinPrice=String(this.minPrice??'').trim()!=='';const hasMaxPrice=String(this.maxPrice??'').trim()!=='';const hasMinCapacity=String(this.minCapacity??'').trim()!=='';return this.products.filter(p=>{const category=p.catalog_category||p.category||'';const brandMatches=this.brandFilter==='Todas'||this.sameCatalogValue(p.brand,this.brandFilter);const categoryMatches=this.categoryFilter==='Todas'||this.sameCatalogValue(category,this.categoryFilter);const searchMatches=!term||this.catalogSearchValue(`${p.name} ${p.brand||''} ${category}`).includes(term);const uses=this.productUses(p);const useMatches=this.useFilter==='Todas'||uses.includes(this.catalogSearchValue(this.useFilter));const colors=[...(p.color_variants||[]).map((variant:any)=>variant.name),...String(p.colors||'').split(',')].map((color:string)=>this.catalogSearchValue(color));const colorMatches=this.colorFilter==='Todas'||colors.includes(this.catalogSearchValue(this.colorFilter));const priceMatches=(!hasMinPrice||Number(p.price)>=Number(this.minPrice))&&(!hasMaxPrice||Number(p.price)<=Number(this.maxPrice));const capacityMatches=!hasMinCapacity||Number(p.capacity_liters)>=Number(this.minCapacity);return brandMatches&&categoryMatches&&searchMatches&&useMatches&&colorMatches&&priceMatches&&capacityMatches}).sort((a,b)=>this.sort==='priceAsc'?a.price-b.price:this.sort==='priceDesc'?b.price-a.price:a.name.localeCompare(b.name));}
 get activeCatalogFilters(){const filters:any[]=[];if(this.brandFilter!=='Todas')filters.push({key:'brand',label:'Marca: '+this.brandFilter});if(this.categoryFilter!=='Todas')filters.push({key:'category',label:'Categoría: '+this.categoryFilter});if(this.useFilter!=='Todas')filters.push({key:'use',label:'Uso: '+this.useFilter});if(this.colorFilter!=='Todas')filters.push({key:'color',label:'Color: '+this.colorFilter});if(String(this.minPrice??'').trim()!=='')filters.push({key:'minPrice',label:'Desde S/ '+this.minPrice});if(String(this.maxPrice??'').trim()!=='')filters.push({key:'maxPrice',label:'Hasta S/ '+this.maxPrice});if(String(this.minCapacity??'').trim()!=='')filters.push({key:'capacity',label:'Desde '+this.minCapacity+' L'});if(this.search.trim())filters.push({key:'search',label:'Búsqueda: '+this.search});return filters}
 get advisorRecommendations(){const use=this.catalogSearchValue(this.advisorUse);const capacity=Number(this.advisorCapacity||0);const hasBudget=String(this.advisorBudget??'').trim()!=='';const budget=Number(this.advisorBudget);return this.products.filter(product=>(!use||this.productUses(product).includes(use))&&(!capacity||Number(product.capacity_liters||0)>=capacity)&&(!hasBudget||Number(product.price)<=budget)).sort((a,b)=>Number(a.price)-Number(b.price)).slice(0,3)}
 get latestProducts(){return this.products.map((product,index)=>({product,index,addedAt:Date.parse(product.created_at||'')})).sort((a,b)=>{if(a.addedAt&&b.addedAt)return b.addedAt-a.addedAt;if(a.addedAt)return -1;if(b.addedAt)return 1;return Number(b.product.id||0)-Number(a.product.id||0)||b.index-a.index}).slice(0,12).map(row=>row.product)}
 get stockTotal(){return this.products.reduce((a,p)=>a+Number(p.stock),0)}
 get lowStockCount(){return this.products.filter(p=>Number(p.stock)<=5).length}
 get reportDateRangeValid(){return !this.reportStartDate||!this.reportEndDate||this.reportStartDate<=this.reportEndDate}
 private isWithinReportRange(value:any){const date=String(value||'').slice(0,10);return this.reportDateRangeValid&&(!this.reportStartDate||date>=this.reportStartDate)&&(!this.reportEndDate||date<=this.reportEndDate)}
 get reportSales(){return this.sales.filter(x=>this.isWithinReportRange(x.created_at||x.date))}
 get reportPurchases(){return this.purchases.filter(x=>this.isWithinReportRange(x.date||x.created_at))}
 get salesTotal(){return this.sales.reduce((a,x)=>a+Number(x.total),0)}
 get purchasesTotal(){return this.purchases.reduce((a,x)=>a+Number(x.amount),0)}
 get reportSalesTotal(){return this.reportSales.reduce((a,x)=>a+Number(x.total||0),0)}
 get reportPurchasesTotal(){return this.reportPurchases.reduce((a,x)=>a+Number(x.amount||0),0)}
 get activeEmployees(){return this.employees.filter(e=>e.active).length}
 get saleTotal(){return this.saleItems.reduce((s,x)=>s+x.quantity*x.price,0)}
 notify(s:string){this.toast=s;setTimeout(()=>this.toast='',3200)}
 go(p:string){this.closeCategoryMenu();const adminPages=['admin','productos-admin','producto-form','trabajadores','trabajador-form','compras','ventas','categorias','almacen','reportes'];if(adminPages.includes(p)&&!this.isLogged)p='login';this.page=p;localStorage.setItem('mhm-page',p);window.scrollTo(0,0);if(p==='catalogo')this.loadPublic();if(adminPages.includes(p))this.loadAdmin();}
 viewAllCatalog(){this.clearCatalogFilters();this.go('catalogo')}
 filterCatalogByBrand(brand:string){this.brandFilter=brand;this.categoryFilter='Todas';this.search='';this.go('catalogo')}
 setCatalogBrand(brand:string){this.brandFilter=brand;if(this.categoryFilter!=='Todas'&&!this.categoriesForCurrentBrand.some(category=>this.sameCatalogValue(category,this.categoryFilter)))this.categoryFilter='Todas'}
 setProductBrand(brand:string){this.productForm.brand=brand;if(!this.categoriesForProductBrand.some(category=>this.sameCatalogValue(category,this.productForm.catalog_category)))this.productForm.catalog_category=this.categoriesForProductBrand[0]||'Mochilas'}
 selectCatalogCategory(category:string){this.categoryFilter=category;this.go('catalogo')}
 clearCatalogFilters(){this.brandFilter='Todas';this.categoryFilter='Todas';this.search='';this.sort='name';this.useFilter='Todas';this.colorFilter='Todas';this.minPrice='';this.maxPrice='';this.minCapacity=''}
 removeCatalogFilter(key:string){if(key==='brand')this.brandFilter='Todas';if(key==='category')this.categoryFilter='Todas';if(key==='use')this.useFilter='Todas';if(key==='color')this.colorFilter='Todas';if(key==='minPrice')this.minPrice='';if(key==='maxPrice')this.maxPrice='';if(key==='capacity')this.minCapacity='';if(key==='search')this.search=''}
 toggleBackpackAdvisor(){this.showBackpackAdvisor=!this.showBackpackAdvisor}
 loadPublic(){this.products=this.read(this.keys.products);this.categories=this.read(this.keys.categories);this.sales=this.read(this.keys.sales);this.syncProductCategories();void this.hydrateProductImages()}
 loadAdmin(){this.products=this.read(this.keys.products);this.categories=this.read(this.keys.categories);this.employees=this.read(this.keys.employees);this.purchases=this.read(this.keys.purchases);this.sales=this.read(this.keys.sales);this.syncProductCategories();void this.hydrateProductImages()}
 private syncProductCategories(){for(const p of this.products){const c=this.categories.find(x=>x.id===Number(p.category_id));const knownCategory=this.catalogCategoryGroups.find(group=>this.sameCatalogValue(group.name,p.catalog_category||p.category||p.category_name||''))?.name;const inferredCategory=knownCategory||(/maleta/i.test(p.name||'')?'Maletas de viaje':/cartera/i.test(p.name||'')?'Carteras':/bolso/i.test(p.name||'')?'Bolsos':'Mochilas');p.brand=String(p.brand||'').trim();p.catalog_category=inferredCategory;p.category=inferredCategory;p.category_name=inferredCategory||c?.name||''}this.write(this.keys.products,this.products)}
 handle(e:any){this.notify(e?.message||'Ocurrió un error. Verifica los datos ingresados.')}
 login(){this.busy=true;const employee=this.read(this.keys.employees).find(e=>e.email.toLowerCase()===this.email.toLowerCase()&&e.password===this.password&&e.active!==false);if(!employee){this.busy=false;this.notify('Correo o contraseña incorrectos');return;}this.user={id:employee.id,name:employee.name,email:employee.email,role:employee.role,permissions:employee.permissions||{}};this.token='local-session';localStorage.setItem('mhm-token',this.token);localStorage.setItem('mhm-user',JSON.stringify(this.user));this.busy=false;this.go('admin');this.notify('Bienvenido, '+this.user.name);this.loadAdmin()}
 logout(){this.token='';this.user=null;localStorage.removeItem('mhm-token');localStorage.removeItem('mhm-user');this.go('inicio')}
 hasPermission(p:string){return this.isAdmin||!!this.user?.permissions?.[p]}
 colorHex(name:string){const colors:Record<string,string>={negro:'#222222',blanco:'#f5f5f5',beige:'#d8c3a5',crema:'#f1e6d2',azul:'#2876bd','azul marino':'#203653',celeste:'#83c9df',gris:'#8a8d91',plomo:'#73777c',rojo:'#d64242',vino:'#722f45',rosado:'#e78fa8',rosa:'#e78fa8',verde:'#4f8a56','verde oliva':'#697444',marron:'#805333',marrón:'#805333',naranja:'#ee8b35',amarillo:'#e5c43b',morado:'#8156a5'};return colors[String(name||'').trim().toLowerCase()]||'#a9a9a9'}
 showProductDetails(p:any){this.selectedProduct=p;const variants=Array.isArray(p.color_variants)&&p.color_variants.length?p.color_variants:String(p.colors||'').split(',').map((name:string)=>({name:name.trim(),hex:this.colorHex(name),image_url:''})).filter((v:any)=>v.name);this.selectedProductColor=variants[0]||null;this.selectedProduct={...p,color_variants:variants};this.selectedProductImageIndex=0;this.productImageZoom=false}
 productDetailImages(){const images=[this.selectedProductColor?.image_url,...(this.selectedProduct?.gallery_images||[]),this.selectedProduct?.image_url].filter((image:any)=>typeof image==='string'&&image.trim());return [...new Set(images.length?images:['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85'])]}
 productDetailImage(){return this.productDetailImages()[this.selectedProductImageIndex]||this.productDetailImages()[0]}
 selectProductColor(color:any){this.selectedProductColor=color;this.selectedProductImageIndex=0;this.productImageZoom=false}
 productInquiryUrl(){const product=this.selectedProduct;if(!product)return 'https://wa.me/51915107094';const color=this.selectedProductColor?.name?` · Color: ${this.selectedProductColor.name}`:'';return `https://wa.me/51915107094?text=${encodeURIComponent(`Hola, deseo información sobre ${product.name}${color} (S/ ${this.money(product.price)}).`)}`}
 closeProductDetails(){this.selectedProduct=null;this.selectedProductColor=null;this.selectedProductImageIndex=0;this.productImageZoom=false}
 openProduct(p?:any){this.editingProduct=p||null;const variants=p?.color_variants?.length?p.color_variants.map((v:any)=>({...v})):String(p?.colors||'').split(',').map((name:string)=>name.trim()).filter(Boolean).map((name:string)=>({name,hex:this.colorHex(name),image_url:''}));this.productForm=p?{...p,category_id:p.category_id||'',catalog_category:p.catalog_category||p.category||'Mochilas',use_case:Array.isArray(p.use_case)?p.use_case.join(', '):p.use_case||'',gallery_images:[...(p.gallery_images||[])],color_variants:variants}:{name:'',brand:'',category_id:'',catalog_category:'Mochilas',description:'',price:0,cost:0,stock:0,colors:'',color_variants:[],gallery_images:[],sku:'',use_case:'',capacity_liters:0,dimensions:'',weight_kg:0,laptop_size:0,material:'',water_resistant:''};this.productFile=null;this.page='producto-form';localStorage.setItem('mhm-page',this.page)}
 addColorVariant(){this.productForm.color_variants.push({name:'',hex:'#a9a9a9',image_url:''})}
 removeColorVariant(index:number){this.productForm.color_variants.splice(index,1)}
 async onColorVariantFile(e:any,index:number){const file=e.target.files?.[0];if(!file)return;try{const image=await this.optimizeGalleryImage(file);if(!image)throw new Error('No se pudo procesar esa imagen');this.productForm.color_variants[index].image_url=await this.uploadProductImage(image)}catch{this.notify('No se pudo guardar la foto en la carpeta local. Inicia la aplicación con npm start e inténtalo nuevamente.')}}
 private optimizeGalleryImage(file:File):Promise<string>{return new Promise(resolve=>{const reader=new FileReader();reader.onerror=()=>resolve('');reader.onload=()=>{const image=new Image();image.onerror=()=>resolve(String(reader.result||''));image.onload=()=>{const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));const context=canvas.getContext('2d');if(!context){resolve(String(reader.result||''));return;}context.drawImage(image,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.82))};image.src=String(reader.result||'')};reader.readAsDataURL(file)})}
 async onGalleryFiles(e:any){const files=Array.from(e.target.files||[]) as File[];try{const images=await Promise.all(files.filter(file=>file.type.startsWith('image/')).map(async file=>{const dataUrl=await this.optimizeGalleryImage(file);return dataUrl?this.uploadProductImage(dataUrl):''}));this.productForm.gallery_images=[...(this.productForm.gallery_images||[]),...images.filter(Boolean)]}catch{this.notify('No se pudieron guardar las fotos en la carpeta local. Inicia la aplicación con npm start e inténtalo nuevamente.')}finally{e.target.value=''}}
 removeGalleryImage(index:number){this.productForm.gallery_images.splice(index,1)}
 async saveProduct(){const p=this.productForm;if(!String(p.name||'').trim()){this.notify('Ingresa el nombre del producto');return;}if(!String(p.brand||'').trim()){this.notify('Selecciona o ingresa una marca');return;}if(!p.catalog_category){this.notify('Selecciona una categoría');return;}if(!Number.isFinite(Number(p.price))||Number(p.price)<0||!Number.isFinite(Number(p.stock))||Number(p.stock)<0||!Number.isFinite(Number(p.cost||0))||Number(p.cost||0)<0){this.notify('Revisa el precio, costo y stock');return;}const variants=(p.color_variants||[]).filter((v:any)=>String(v.name||'').trim()).map((v:any)=>({...v,name:String(v.name).trim()}));const all=this.read(this.keys.products);const item={...p,brand:String(p.brand).trim(),catalog_category:p.catalog_category,category:p.catalog_category,category_name:p.catalog_category,colors:variants.length?variants.map((v:any)=>v.name).join(', '):p.colors,color_variants:variants,gallery_images:p.gallery_images||[],use_case:String(p.use_case||'').split(',').map((use:string)=>use.trim()).filter(Boolean),capacity_liters:Number(p.capacity_liters)||0,dimensions:String(p.dimensions||'').trim(),weight_kg:Number(p.weight_kg)||0,laptop_size:Number(p.laptop_size)||0,material:String(p.material||'').trim(),water_resistant:p.water_resistant||'',id:this.editingProduct?.id||Math.max(0,...all.map(x=>Number(x.id)))+1,category_id:this.editingProduct?.category_id||null,price:Number(p.price),cost:Number(p.cost||0),stock:Number(p.stock),image_url:this.editingProduct?.image_url||'',created_at:this.editingProduct?.created_at||new Date().toISOString()};if(this.productFile){try{const encoded=this.productFile.type.startsWith('image/')?await this.optimizeGalleryImage(this.productFile):await this.fileToDataUrl(this.productFile);if(!encoded)throw new Error('No se pudo leer el archivo');item.image_url=await this.uploadProductImage(encoded)}catch{this.notify('No se pudo guardar la foto en la carpeta local. Inicia la aplicación con npm start e inténtalo nuevamente.');return}}await this.persistProduct(all,item)}
 private fileToDataUrl(file:File):Promise<string>{return new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>resolve('');reader.readAsDataURL(file)})}
 private normalizeProductImageUrl(url:string):string{return url.startsWith('/uploads/products/')?url.replace('/uploads/products/','/api/uploads/products/'):url}
 private async uploadProductImage(dataUrl:string):Promise<string>{if(!dataUrl.startsWith('data:'))return this.normalizeProductImageUrl(dataUrl);const response=await fetch('/api/uploads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dataUrl})});const result=await response.json();if(!response.ok||!result.url)throw new Error(result.error||'Falló la carga de imagen');return result.url}
 private async openProductImagesDb():Promise<IDBDatabase>{if(!('indexedDB'in window))throw new Error('IndexedDB no está disponible');if(!this.productImagesDb)this.productImagesDb=new Promise((resolve,reject)=>{const request=indexedDB.open('mhm-store-product-images',1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('images'))request.result.createObjectStore('images')};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('No se pudo abrir el almacenamiento de imágenes'))});return this.productImagesDb}
 private async writeProductImages(id:any,assets:any):Promise<void>{const db=await this.openProductImagesDb();await new Promise<void>((resolve,reject)=>{const transaction=db.transaction('images','readwrite');transaction.objectStore('images').put(assets,String(id));transaction.oncomplete=()=>resolve();transaction.onerror=()=>reject(transaction.error);transaction.onabort=()=>reject(transaction.error||new Error('No se pudo guardar la foto'))})}
 private async readProductImages(id:any):Promise<any|null>{const db=await this.openProductImagesDb();return new Promise((resolve,reject)=>{const request=db.transaction('images','readonly').objectStore('images').get(String(id));request.onsuccess=()=>resolve(request.result||null);request.onerror=()=>reject(request.error)})}
 private async clearProductImagesCache():Promise<void>{const db=await this.openProductImagesDb();await new Promise<void>((resolve,reject)=>{const transaction=db.transaction('images','readwrite');transaction.objectStore('images').clear();transaction.oncomplete=()=>resolve();transaction.onerror=()=>reject(transaction.error)})}
 private async restoreProductImages(product:any):Promise<any>{const assets=await this.readProductImages(product.id);if(!assets)return {...product,image_url:this.normalizeProductImageUrl(product.image_url||''),color_variants:(product.color_variants||[]).map((variant:any)=>({...variant,image_url:this.normalizeProductImageUrl(variant.image_url||'')})),gallery_images:(product.gallery_images||[]).map((image:any)=>this.normalizeProductImageUrl(image||''))};return {...product,image_url:this.normalizeProductImageUrl(product.image_url||assets.image_url||''),color_variants:(product.color_variants||[]).map((variant:any,index:number)=>({...variant,image_url:this.normalizeProductImageUrl(variant.image_url||assets.color_images?.[index]||'')})),gallery_images:(product.gallery_images||[]).map((image:any,index:number)=>this.normalizeProductImageUrl(image||assets.gallery_images?.[index]||'')).filter(Boolean)}}
 private async externalizeProductImages(product:any):Promise<any>{const variants=product.color_variants||[];const gallery=product.gallery_images||[];try{return {...product,image_url:await this.uploadProductImage(product.image_url||''),color_variants:await Promise.all(variants.map(async(variant:any)=>({...variant,image_url:await this.uploadProductImage(variant.image_url||'')}))),gallery_images:await Promise.all(gallery.map((image:any)=>this.uploadProductImage(image||'')))}}catch(error){throw error}}
 private async hydrateProductImages():Promise<void>{try{this.products=await Promise.all(this.products.map(product=>this.restoreProductImages(product)))}catch(error){console.warn('No se pudieron cargar las fotos guardadas del catálogo',error)}}
 private async persistProduct(all:any[],item:any){const i=all.findIndex(x=>x.id===item.id);if(i>=0)all[i]=item;else all.push(item);try{const restored=await Promise.all(all.map(product=>this.restoreProductImages(product)));const stored=await Promise.all(restored.map(product=>this.externalizeProductImages(product)));this.write(this.keys.products,stored);void this.clearProductImagesCache().catch(()=>{});this.notify('Producto guardado. Las fotos quedaron en public/uploads/products.');this.go('productos-admin')}catch(error:any){if(error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_EXCEEDED')this.notify('El almacenamiento del navegador está lleno. Libera espacio y vuelve a guardar.');else this.notify('No se pudieron guardar las fotos en la carpeta local. Verifica que iniciaste la app con npm start.')}}
 onFile(e:any){this.productFile=e.target.files?.[0]||null}
 deleteProduct(p:any){if(confirm(`¿Eliminar ${p.name}?`)){this.write(this.keys.products,this.read(this.keys.products).filter(x=>x.id!==p.id));void this.openProductImagesDb().then(db=>new Promise<void>(resolve=>{const request=db.transaction('images','readwrite').objectStore('images').delete(String(p.id));request.onsuccess=()=>resolve();request.onerror=()=>resolve()})).catch(()=>{});this.loadAdmin();this.notify('Producto eliminado')}}
 saveCategory(){if(!this.categoryName.trim()){this.notify('Ingresa el nombre de la categoría');return;}const all=this.read(this.keys.categories);all.push({id:Math.max(0,...all.map(x=>Number(x.id)))+1,name:this.categoryName.trim(),description:this.categoryDescription.trim()});this.write(this.keys.categories,all);this.categoryName='';this.categoryDescription='';this.loadAdmin();this.notify('Categoría creada')}
 deleteCategory(c:any){if(confirm('¿Eliminar categoría?')){this.write(this.keys.categories,this.read(this.keys.categories).filter(x=>x.id!==c.id));this.loadAdmin()}}
 openEmployee(e?:any){this.editingEmployee=e||null;this.employeeForm=e?{...e,confirmPassword:'',password:'',permissions:{...e.permissions}}:{name:'',email:'',password:'',confirmPassword:'',role:'trabajador',permissions:{sales:true,stock:true,products:false,reports:false,employees:false}};this.page='trabajador-form';localStorage.setItem('mhm-page',this.page)}
 saveEmployee(){if(!this.employeeForm.name||!this.employeeForm.email){this.notify('Completa nombre y correo');return;}if(!this.editingEmployee&&this.employeeForm.password!==this.employeeForm.confirmPassword){this.notify('Las contraseñas no coinciden');return;}if(!this.editingEmployee&&this.employeeForm.password.length<6){this.notify('La contraseña debe tener al menos 6 caracteres');return;}const all=this.read(this.keys.employees);if(all.some(e=>e.email.toLowerCase()===this.employeeForm.email.toLowerCase()&&e.id!==this.editingEmployee?.id)){this.notify('Ese correo ya está registrado');return;}const item={...this.employeeForm,id:this.editingEmployee?.id||Math.max(0,...all.map(x=>Number(x.id)))+1,active:true,created_at:this.editingEmployee?.created_at||new Date().toISOString()};if(this.editingEmployee&&!item.password)item.password=this.editingEmployee.password;delete item.confirmPassword;const i=all.findIndex(x=>x.id===item.id);if(i>=0)all[i]=item;else all.push(item);this.write(this.keys.employees,all);this.notify('Trabajador guardado');this.go('trabajadores')}
 deleteEmployee(e:any){if(confirm(`¿Eliminar a ${e.name}?`)){this.write(this.keys.employees,this.read(this.keys.employees).filter(x=>x.id!==e.id));this.loadAdmin();this.notify('Trabajador eliminado')}}
 stockForPurchase(productId:any){return this.products.find(p=>p.id===Number(productId))?.stock??'—'}

 productNameForPurchase(productId:any){return this.products.find(p=>p.id===Number(productId))?.name||''}
 selectPurchaseProduct(line:any){
  const term=String(line.product_search||'').trim().toLocaleLowerCase();
  const product=this.products.find(p=>String(p.name||'').trim().toLocaleLowerCase()===term);
  if(!product){line.product_id='';return}
  line.product_id=product.id;
  if(!Number(line.unit_cost))line.unit_cost=Number(product.cost||0);
 }
 addPurchaseLine(){this.purchaseLines.push({product_id:'',quantity:1,unit_cost:0})}
 removePurchaseLine(i:number){if(this.purchaseLines.length===1){this.purchaseLines[0]={product_id:'',quantity:1,unit_cost:0};return;}this.purchaseLines.splice(i,1)}
 get purchaseGrandTotal(){return this.purchaseLines.reduce((sum,x)=>sum+Number(x.quantity||0)*Number(x.unit_cost||0),0)}
 get lastFiveMonths(){return this.reportMonths(5)}
 get reportMonthsData(){return this.reportMonths(12)}
 private reportMonths(defaultCount:number){
  const now=new Date();const start=this.reportStartDate?new Date(this.reportStartDate+'T00:00:00'):new Date(now.getFullYear(),now.getMonth()-defaultCount+1,1);const end=this.reportEndDate?new Date(this.reportEndDate+'T00:00:00'):now;
  if(!this.reportDateRangeValid)return [];
  const first=new Date(start.getFullYear(),start.getMonth(),1);const last=new Date(end.getFullYear(),end.getMonth(),1);const months:any[]=[];
  for(let d=new Date(first);d<=last;d.setMonth(d.getMonth()+1)){const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');const purchases=this.reportPurchases.filter(x=>String(x.date||x.created_at||'').slice(0,7)===key).reduce((a,x)=>a+Number(x.amount||0),0);const sales=this.reportSales.filter(x=>String(x.created_at||x.date||'').slice(0,7)===key).reduce((a,x)=>a+Number(x.total||0),0);months.push({key,label:d.toLocaleDateString('es-PE',{month:'short'}).replace('.',''),month:d.toLocaleDateString('es-PE',{month:'long',year:'numeric'}),purchases,sales,max:Math.max(purchases,sales,1)});}
  return months;
 }
 get popularProducts(){const totals:any={};for(const sale of this.reportSales){for(const item of (sale.items||[])){const key=String(item.product_id??item.name);if(!totals[key])totals[key]={name:item.name||item.product_name||'Producto',quantity:0};totals[key].quantity+=Number(item.quantity||0)}}return (Object.values(totals) as {name:string;quantity:number}[]).sort((a,b)=>b.quantity-a.quantity).slice(0,5)}
 get monthlyReport(){return this.reportMonthsData}
 exportMonthlyExcel(){if(!this.reportDateRangeValid){this.notify('La fecha inicial no puede ser posterior a la fecha final');return;}const esc=(v:any)=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');const sheet=(name:string,headers:string[],rows:any[][])=>`<Worksheet ss:Name="${name}"><Table><Row>${headers.map(h=>`<Cell><Data ss:Type="String">${esc(h)}</Data></Cell>`).join('')}</Row>${rows.map(r=>`<Row>${r.map(v=>`<Cell><Data ss:Type="${typeof v==='number'?'Number':'String'}">${esc(v)}</Data></Cell>`).join('')}</Row>`).join('')}</Table></Worksheet>`;const monthly=this.monthlyReport.map(x=>[x.month,x.purchases,x.sales,x.sales-x.purchases]);const popular=this.popularProducts.map((x:any,i:number)=>[i+1,x.name,x.quantity]);const pairs=this.lastFiveMonths.map(x=>[x.label,x.key,x.purchases,x.sales]);const xml=`<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${sheet('Reporte mensual',['Mes','Compras (S/)','Ventas (S/)','Balance (S/)'],monthly)}${sheet('Top productos',['Puesto','Producto','Unidades vendidas'],popular)}${sheet('Ultimos 5 meses',['Mes','Periodo','Compras (S/)','Ventas (S/)'],pairs)}</Workbook>`;const blob=new Blob([xml],{type:'application/vnd.ms-excel;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='MHM-Reporte-mensual.xls';a.click();URL.revokeObjectURL(url);this.notify('Reporte Excel generado')}
 savePurchase(){const p=this.purchaseForm;if(!p.date||!this.purchaseLines.length||this.purchaseLines.some(x=>!x.product_id||!Number.isInteger(Number(x.quantity))||Number(x.quantity)<1||!Number.isFinite(Number(x.unit_cost))||Number(x.unit_cost)<0)){this.notify('Completa producto, cantidad y costo en cada fila');return;}const all=this.read(this.keys.products);const purchases=this.read(this.keys.purchases);for(const line of this.purchaseLines){if(!all.some(x=>x.id===Number(line.product_id))){this.notify('Hay un producto no válido');return;}}const groupId=Date.now();for(const line of this.purchaseLines){const product=all.find(x=>x.id===Number(line.product_id));const quantity=Number(line.quantity);const amount=quantity*Number(line.unit_cost);if(p.status==='Recibido')product.stock=Number(product.stock)+quantity;purchases.unshift({...p,id:groupId+Math.random(),group_id:groupId,product_id:product.id,product_name:product.name,quantity,unit_cost:Number(line.unit_cost),amount,created_at:new Date().toISOString()});}this.write(this.keys.products,all);this.write(this.keys.purchases,purchases);this.purchaseLines=[{product_id:'',quantity:1,unit_cost:0}];this.purchaseForm={...p,date:new Date().toISOString().slice(0,10),detail:''};this.loadAdmin();this.notify('Compra registrada y stock actualizado')}
 addSaleItem(p:any){const line=this.saleItems.find(x=>x.product_id===p.id);if(line){if(line.quantity>=p.stock){this.notify('Stock insuficiente');return;}line.quantity++}else if(p.stock>0)this.saleItems.push({product_id:p.id,name:p.name,quantity:1,price:Number(p.price),stock:p.stock});else this.notify('Producto sin stock')}
 changeSaleQty(i:number,d:number){const item=this.saleItems[i];if(d>0&&item.quantity>=item.stock){this.notify('No hay más unidades disponibles');return;}item.quantity+=d;if(item.quantity<1)this.saleItems.splice(i,1)}
 saveSale(){if(!this.saleItems.length){this.notify('Agrega productos a la venta');return;}const all=this.read(this.keys.products);for(const line of this.saleItems){const p=all.find(x=>x.id===line.product_id);if(!p||p.stock<line.quantity){this.notify('Stock insuficiente para '+line.name);return;}}for(const line of this.saleItems){const p=all.find(x=>x.id===line.product_id);p.stock=Number(p.stock)-line.quantity;}const sale={id:Date.now(),...this.saleForm,items:this.saleItems.map(x=>({...x})),total:this.saleTotal,created_at:new Date().toISOString()};this.write(this.keys.products,all);this.write(this.keys.sales,[sale,...this.read(this.keys.sales)]);this.saleItems=[];this.loadAdmin();this.notify('Venta registrada. Inventario actualizado.')}
 downloadReceipt(id:number){
  const sale=this.sales.find(x=>x.id===id);
  if(!sale)return;
  const rows=sale.items.map((x:any)=>`<tr>
    <td class="item-name">${x.name}<small>${x.quantity} × S/ ${this.money(x.price)}</small></td>
    <td class="item-total">S/ ${this.money(x.quantity*x.price)}</td>
  </tr>`).join('');
  const html=`<!doctype html><html lang="es"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ticket MHM ${id}</title>
  <style>
    @page{size:80mm auto;margin:3mm}
    *{box-sizing:border-box}
    html,body{margin:0;padding:0;background:#fff;color:#171717}
    body{font:12px/1.4 Arial,Helvetica,sans-serif}
    .ticket{width:100%;max-width:74mm;margin:0 auto;padding:2mm 1mm}
    .brand{text-align:center;padding:3mm 0 2mm;border-bottom:1px dashed #777}
    .brand h1{font-size:23px;letter-spacing:2px;margin:0;font-weight:800}
    .brand p{font-size:9px;letter-spacing:3px;margin:1px 0 0}
    .ticket-title{text-align:center;font-weight:700;font-size:13px;margin:3mm 0 1mm;text-transform:uppercase}
    .meta{font-size:10px;margin:2mm 0}
    .meta div{display:flex;justify-content:space-between;gap:8px;margin:1mm 0}
    .rule{border:0;border-top:1px dashed #777;margin:3mm 0}
    table{width:100%;border-collapse:collapse;font-size:11px}
    td{padding:2mm 0;vertical-align:top}
    .item-name{width:70%;padding-right:3mm}
    .item-name small{display:block;font-size:9px;color:#444;margin-top:1px}
    .item-total{text-align:right;white-space:nowrap;font-weight:600}
    .total{display:flex;justify-content:space-between;align-items:center;font-size:16px;font-weight:800;margin:3mm 0}
    .payment{font-size:10px;margin:2mm 0}
    .thanks{text-align:center;font-size:10px;margin:5mm 0 2mm}
    .legal{text-align:center;font-size:8px;color:#555;margin-top:2mm}
    @media screen{body{background:#eee;padding:12px}.ticket{background:#fff;box-shadow:0 2px 12px #0002;padding:6mm}}
    @media print{body{padding:0}.ticket{box-shadow:none;padding:0}}
  </style></head><body><main class="ticket">
    <header class="brand"><h1>MHM</h1><p>STORE</p></header>
    <div class="ticket-title">Ticket de venta</div>
    <section class="meta">
      <div><span>Comprobante</span><b>${sale.document_type||'Venta'}</b></div>
      <div><span>N.º de operación</span><b>${id}</b></div>
      <div><span>Fecha</span><b>${new Date(sale.created_at).toLocaleString('es-PE')}</b></div>
      <div><span>Cliente</span><b>${sale.customer_name||'Consumidor final'}</b></div>
    </section>
    <hr class="rule">
    <table><tbody>${rows}</tbody></table>
    <hr class="rule">
    <div class="total"><span>TOTAL</span><span>S/ ${this.money(sale.total)}</span></div>
    <p class="payment">Medio de pago: <b>${sale.payment_method||'No especificado'}</b></p>
    <hr class="rule">
    <p class="thanks">¡Gracias por tu compra!<br>Vuelve pronto a MHM STORE</p>
    <p class="legal">Documento interno de demostración.<br>No es comprobante electrónico autorizado por SUNAT.</p>
  </main></body></html>`;
  const receiptWindow=window.open('','_blank');
  if(!receiptWindow){this.notify('Permite las ventanas emergentes para generar el ticket');return;}
  receiptWindow.document.open();receiptWindow.document.write(html);receiptWindow.document.close();
  receiptWindow.focus();receiptWindow.print();
 }
 money(n:any){return Number(n||0).toFixed(2)}
}
