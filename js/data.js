(() => {
  const starterProducts = [
    {id:"p1",name:"Chicken Curry Cut",category:"Chicken",description:"Chicken pieces prepared for curries and everyday cooking.",image:"https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=1000&q=85",active:true,featured:true},
    {id:"p2",name:"Chicken Breast",category:"Chicken",description:"Boneless chicken breast for grilling, pan cooking and meal preparation.",image:"https://images.unsplash.com/photo-1606728035253-49e8a23146de?auto=format&fit=crop&w=1000&q=85",active:true,featured:false},
    {id:"p3",name:"Fresh Mutton",category:"Mutton",description:"Mutton cuts for traditional recipes and home cooking.",image:"https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=1000&q=85",active:true,featured:true},
    {id:"p4",name:"Whole Fish",category:"Fish & Seafood",description:"Whole fish for a variety of regional and coastal preparations.",image:"https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=1000&q=85",active:true,featured:false},
    {id:"p5",name:"Fish Fillets",category:"Fish & Seafood",description:"Fish fillets suitable for quick and simple meals.",image:"https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1000&q=85",active:true,featured:false},
    {id:"p6",name:"Farm Eggs",category:"Eggs",description:"Eggs for breakfast, baking and everyday cooking.",image:"https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=1000&q=85",active:true,featured:true}
  ];
  const read = (key, fallback) => {
    try { const v=localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  window.TaqdeerData = {
    getProducts: () => read("taqdeer_products_v2", starterProducts),
    saveProducts: value => save("taqdeer_products_v2", value),
    getBusiness: () => read("taqdeer_business_v2", {phone:"",whatsapp:"",email:"",address:"NO 71, 72, Taqdeer Enterprise, Khanna Market, SRC Godown, near Takdir Chicken Shop, Ward 12B, Gandhidham, Gujarat 370201, India"}),
    saveBusiness: value => save("taqdeer_business_v2", value),
    categories: ["All","Chicken","Mutton","Fish & Seafood","Eggs","Other"]
  };
})();