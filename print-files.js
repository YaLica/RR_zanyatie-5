'use strict';
(() => {
  const page=document.getElementById('files');
  const dialog=document.getElementById('pdfDialog');
  const title=document.getElementById('pdfDialogTitle');
  const image=document.getElementById('largePdfPreview');
  const download=document.getElementById('dialogDownload');
  const close=document.getElementById('closePdfDialog');
  let caller=null;
  page.addEventListener('click',e=>{
    const button=e.target.closest('button[data-preview]');
    if(!button || dialog.open)return;
    caller=button;
    title.textContent=button.dataset.title;
    image.alt=button.dataset.title;
    image.src=button.dataset.preview;
    download.href=button.dataset.pdf;
    dialog.showModal();
    close.focus();
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{ if(e.target===dialog)dialog.close(); });
  dialog.addEventListener('close',()=> {
    const button=caller;caller=null;
    if(button&&!page.hidden)button.focus({preventScroll:true});
  });
  window.addEventListener('hashchange',()=> {if(location.hash!=='#files'&&dialog.open)dialog.close();});
})();
