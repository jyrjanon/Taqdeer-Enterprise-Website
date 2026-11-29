(() => {
  const $=id=>document.getElementById(id);
  const dialog=$("productDialog"), form=$("productForm");
  let products=window.TaqdeerData.getProducts();
  let uploadedImage="";
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function refresh(){
    $("totalProducts").textContent=products.length;
    $("visibleProducts").textContent=products.filter(p=>p.active).length;
    $("categoryCount").textContent=new Set(products.map(p=>p.category)).size;
    const q=$("adminSearch").value.trim().toLowerCase();
    const list=products.filter(p=>`${p.name} ${p.category}`.toLowerCase().includes(q));
    $("adminProductRows").innerHTML=list.map(p=>`<tr>
      <td><div class="admin-product"><img src="${esc(p.image)}" alt=""><span>${esc(p.name)}</span></div></td>
      <td>${esc(p.category)}</td>
      <td><button class="status-pill ${p.active?"":"hidden"}" data-toggle="${esc(p.id)}">${p.active?"Visible":"Hidden"}</button></td>
      <td><div class="row-actions"><button data-edit="${esc(p.id)}">Edit</button><button class="delete-button" data-delete="${esc(p.id)}">Delete</button></div></td>
    </tr>`).join("");
    $("adminEmpty").hidden=list.length!==0;
  }
  function persist(){window.TaqdeerData.saveProducts(products);refresh();}
  function openNew(){
    form.reset();$("productId").value="";$("productActive").checked=true;$("productFeatured").checked=false;
    $("dialogTitle").textContent="Add product";$("dialogEyebrow").textContent="NEW PRODUCT";
    $("productMessage").textContent="";uploadedImage="";dialog.showModal();
  }
  function openEdit(id){
    const p=products.find(x=>x.id===id);if(!p)return;
    $("productId").value=p.id;$("productName").value=p.name;$("productCategory").value=p.category;
    $("productDescription").value=p.description;$("productImage").value=p.image||"";
    $("productActive").checked=!!p.active;$("productFeatured").checked=!!p.featured;
    $("dialogTitle").textContent="Edit product";$("dialogEyebrow").textContent="UPDATE PRODUCT";
    $("productMessage").textContent="";uploadedImage="";dialog.showModal();
  }
  $("addProductBtn").addEventListener("click",openNew);
  $("closeDialog").addEventListener("click",()=>dialog.close());
  $("cancelDialog").addEventListener("click",()=>dialog.close());
  $("adminSearch").addEventListener("input",refresh);
  $("adminProductRows").addEventListener("click",e=>{
    const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]"),toggle=e.target.closest("[data-toggle]");
    if(edit)openEdit(edit.dataset.edit);
    if(del&&confirm("Delete this product?")){products=products.filter(p=>p.id!==del.dataset.delete);persist();}
    if(toggle){products=products.map(p=>p.id===toggle.dataset.toggle?{...p,active:!p.active}:p);persist();}
  });
  $("productImageFile").addEventListener("change",e=>{
    const file=e.target.files?.[0];if(!file)return;
    if(file.size>2*1024*1024){$("productMessage").textContent="Please choose an image smaller than 2 MB.";e.target.value="";return;}
    const reader=new FileReader();reader.onload=()=>{uploadedImage=reader.result;};reader.readAsDataURL(file);
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const id=$("productId").value||`p-${Date.now()}`;
    const previous=products.find(p=>p.id===id);
    const image=uploadedImage||$("productImage").value.trim()||(previous?.image||"");
    if(!image){$("productMessage").textContent="Please add an image URL or choose an image.";return;}
    const product={id,name:$("productName").value.trim(),category:$("productCategory").value,description:$("productDescription").value.trim(),image,active:$("productActive").checked,featured:$("productFeatured").checked};
    products=previous?products.map(p=>p.id===id?product:p):[product,...products];
    persist();dialog.close();
  });
  const business=window.TaqdeerData.getBusiness();
  $("businessPhone").value=business.phone||"";
  $("businessWhatsapp").value=business.whatsapp||"";
  $("businessEmail").value=business.email||"";
  $("businessAddress").value=business.address||"Gandhidham, Gujarat, India";
  $("businessForm").addEventListener("submit",e=>{
    e.preventDefault();
    window.TaqdeerData.saveBusiness({phone:$("businessPhone").value.trim(),whatsapp:$("businessWhatsapp").value.trim(),email:$("businessEmail").value.trim(),address:$("businessAddress").value.trim()});
    $("businessMessage").textContent="Contact information saved in this browser.";
  });
  refresh();
})();