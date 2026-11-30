(() => {
  const fbCfg = window.TAQDEER_FIREBASE || {};
  const defaults = window.TAQDEER_CONFIG || {};
  const configured = !!(fbCfg.apiKey && fbCfg.projectId && window.firebase);

  let db = null, auth = null;
  if (configured) {
    if (!firebase.apps.length) firebase.initializeApp(fbCfg);
    db = firebase.firestore();
    auth = typeof firebase.auth === "function" ? firebase.auth() : null;   // auth SDK is only loaded on admin.html
  }

  // Shown only when Firebase is not set up yet, or cannot be reached.
  const starterProducts = [
    {name:"Chicken Curry Cut",category:"Chicken",description:"Chicken pieces prepared for curries and everyday cooking.",image:"https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=1000&q=85",active:true,featured:true},
    {name:"Chicken Breast",category:"Chicken",description:"Boneless chicken breast for grilling, pan cooking and meal preparation.",image:"https://images.unsplash.com/photo-1606728035253-49e8a23146de?auto=format&fit=crop&w=1000&q=85",active:true,featured:false},
    {name:"Fresh Mutton",category:"Mutton",description:"Mutton cuts for traditional recipes and home cooking.",image:"https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=1000&q=85",active:true,featured:true},
    {name:"Whole Fish",category:"Fish & Seafood",description:"Whole fish for a variety of regional and coastal preparations.",image:"https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=1000&q=85",active:true,featured:false},
    {name:"Fish Fillets",category:"Fish & Seafood",description:"Fish fillets suitable for quick and simple meals.",image:"https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1000&q=85",active:true,featured:false},
    {name:"Farm Eggs",category:"Eggs",description:"Eggs for breakfast, baking and everyday cooking.",image:"https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=1000&q=85",active:true,featured:true}
  ].map((p, i) => ({...p, id: "starter" + i, createdAt: 1000 - i}));

  // Only allow image sources that are safe to show: https links, files in /assets/, or small embedded photos.
  const safeImage = u => {
    u = String(u || "").trim();
    return (/^https:\/\//i.test(u) || /^assets\/[\w\-./]+$/.test(u) || /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(u)) ? u : "";
  };
  const MAX_IMAGE_CHARS = 700000;   // Firestore documents are limited to 1 MB

  const byNewest = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);
  const clean = p => {
    const image = safeImage(p.image);
    if (!image) throw new Error("Please use a photo or an https:// image link.");
    if (image.length > MAX_IMAGE_CHARS) throw new Error("This photo is too large. Please choose a smaller one.");
    const name = String(p.name || "").trim().slice(0, 90);
    if (!name) throw new Error("Please enter a product name.");
    return {
      name,
      category: ["Chicken","Mutton","Fish & Seafood","Eggs","Other"].includes(p.category) ? p.category : "Other",
      description: String(p.description || "").trim().slice(0, 300),
      image,
      active: !!p.active,
      featured: !!p.featured
    };
  };

  // ---------- Public site ----------
  async function fetchProducts() {
    const snap = await db.collection("products").get();
    return snap.docs.map(d => ({id: d.id, ...d.data()})).sort(byNewest);
  }

  async function load() {
    if (!configured) return starterProducts;
    try { return await fetchProducts(); }
    catch (err) { console.warn("Could not load products."); return starterProducts; }
  }

  async function loadBusiness() {
    if (!configured) return {...defaults};
    try {
      const doc = await db.collection("settings").doc("business").get();
      return doc.exists ? {...defaults, ...doc.data()} : {...defaults};
    } catch (err) {
      console.warn("Could not load business settings.");
      return {...defaults};
    }
  }

  // ---------- Admin panel ----------
  const admin = {
    configured,
    getProducts: fetchProducts,
    async addProduct(p) {
      const data = {...clean(p), createdAt: Date.now()};
      const ref = await db.collection("products").add(data);
      return {id: ref.id, ...data};
    },
    async updateProduct(id, p) {
      const data = clean(p);
      await db.collection("products").doc(id).update(data);
      return data;
    },
    setActive: (id, active) => db.collection("products").doc(id).update({active}),
    deleteProduct: id => db.collection("products").doc(id).delete(),
    async seedStarter() {
      const batch = db.batch();
      starterProducts.forEach(p => {
        const {id, ...rest} = p;
        batch.set(db.collection("products").doc(), {...clean(rest), createdAt: Date.now() - Number(id.replace("starter", ""))});
      });
      await batch.commit();
    },
    saveBusiness: data => db.collection("settings").doc("business").set({
      phone: String(data.phone || "").trim().slice(0, 40),
      whatsapp: String(data.whatsapp || "").trim().slice(0, 40),
      email: String(data.email || "").trim().slice(0, 120),
      address: String(data.address || "").trim().slice(0, 300)
    }, {merge: true}),
    async getBusiness() {
      const doc = await db.collection("settings").doc("business").get();
      return doc.exists ? {...defaults, ...doc.data()} : {...defaults};
    },
    // SESSION persistence: you are logged out when the browser tab is closed (safer on shared computers).
    async signIn(email, password) {
      await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
      return auth.signInWithEmailAndPassword(email, password);
    },
    signOut: () => auth.signOut(),
    resetPassword: email => auth.sendPasswordResetEmail(email),
    onAuth: cb => auth.onAuthStateChanged(cb)
  };

  window.TaqdeerData = {
    load,
    loadBusiness,
    admin,
    safeImage,
    categories: ["All","Chicken","Mutton","Fish & Seafood","Eggs","Other"]
  };
})();
