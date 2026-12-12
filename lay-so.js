(function(){
/* Nút "Lấy sổ đầu bài" chạy trên trang vnEdu: chỉ ĐỌC sổ, không sửa gì. */
var CS=document.currentScript;var BASE=CS&&CS.src?CS.src.split('lay-so.js')[0]:'https://tpk792023.github.io/kiem-tra-so-dau-bai/';
var VER='2026-12-12c'; /* đổi số này mỗi lần sửa để khung cũ trên trang được thay bằng khung mới */
if(window.__ksdbPanel&&document.body.contains(window.__ksdbPanel)){if(window.__ksdbVer===VER){window.__ksdbPanel.style.display='block';return}window.__ksdbPanel.remove()}
window.__ksdbVer=VER;
if(typeof Ext==='undefined'){alert('Thầy cô mở trang vnEdu (Sổ đầu bài → Chi tiết sổ đầu bài) rồi mới bấm nút này.');return}
var G=window.__ksdbData=window.__ksdbData||{};
function comps(){var a=Ext.ComponentManager.all;return a.getArray?a.getArray():(a.items||[])}
function combo(n){var l=comps().filter(function(c){return c.name===n&&c.store&&!c.isDestroyed&&c.rendered&&c.el&&c.el.dom&&document.body.contains(c.el.dom)&&c.el.dom.offsetParent});return l[l.length-1]}
function txt(e){return e?(e.innerText||e.textContent||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim():''}
function grab(){
  var f=document.querySelector('form[id$="_frm"]');if(!f)return null;var t=f.querySelector('table.table');if(!t)return null;
  var lc=combo('cboLopHoc'),lop=lc?lc.getRawValue():'';var ti=f.querySelector('input[name=iTuanHoc]');var tuan=ti?ti.value:'';
  var dates={};[].forEach.call(t.querySelectorAll('div[class^="thu"]'),function(d){dates[d.className.replace('thu','')]=txt(d)});
  var rows=[];
  [].forEach.call(t.querySelectorAll('td[tiet]'),function(td){
    if(!td.getAttribute('buoi'))return; // ô vắng cũng có thuộc tính tiet
    var c=[],n=td.nextElementSibling;while(n){c.push(n);n=n.nextElementSibling}
    var thu=td.getAttribute('thu');var vc=c[3];var names=vc?[].map.call(vc.querySelectorAll('p'),txt).filter(Boolean):[];
    var sl=td.getAttribute('soluong_nghi');var vt=txt(vc);var m=vt.match(/V[ắa]ng:\s*(\d+)/i);var tong=m?m[1]:(sl!==''&&sl!=null?sl:''); /* lấy số vắng hiện trên sổ ("Vắng: N"), thuộc tính ẩn soluong_nghi có lúc sai */
    var P=0,K=0;names.forEach(function(s){if(/\(\s*P\s*\)/i.test(s))P++;else if(/\(\s*K\s*\)/i.test(s))K++});
    var dx=txt(c[7]);var dm=dx.match(/^([\d.,]+)\s*\/\s*(.*)$/);
    rows.push([lop,tuan,(thu==='8'||thu==='1'?'CN':'Thứ '+thu)+' ('+(dates[thu]||'')+')',td.getAttribute('buoi')==='2'?'Chiều':'Sáng',
      td.getAttribute('tiet'),txt(c[1]),txt(c[2]),tong===''?'':('Vắng: '+tong+(names.length?' – '+names.join(', '):'')),
      tong===''?'':P,tong===''?'':K,txt(c[4]),txt(c[6]),dm?dm[1]:(dx&&!isNaN(parseFloat(dx))?dx:''),dm?dm[2]:(isNaN(parseFloat(dx))?dx:''),txt(c[8]),txt(c[8])]);
  });
  var s=f.innerText||'';var i=s.indexOf('Ý kiến nhận xét của BGH');var j=s.indexOf('- Tổng số tiết');
  var foot=i>=0?s.slice(i+24,j>i?j:undefined):'';var parts=[],re=/([\s\S]*?)Người ký:\s*([^\n]*)/g,mm;
  while((mm=re.exec(foot))){parts.push({text:mm[1].replace(/[.…]{3,}/g,' ').replace(/\s+/g,' ').trim(),ky:mm[2].trim()})}
  var gvcn=parts.length>1?parts[0]:null,bgh=parts.length>1?parts[1]:null;
  var nm=function(x){return String(x||'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim()};var cnName=nm(GVCN[String(lop||'').replace(/\s+/g,'').toUpperCase()]);
  if(parts.length===1&&cnName&&parts[0].ky){var k1=nm(parts[0].ky);if(k1===cnName||cnName.endsWith(' '+k1)||k1.endsWith(' '+cnName))gvcn=parts[0];else bgh=parts[0]} /* biết tên GVCN: người ký là GVCN thì là ý kiến GVCN, khác thì là BGH */
  else if(parts.length===1){var shl=rows.filter(function(r){return /sinh ho[aạ]t/i.test(r[5])&&r[14]}).map(function(r){return r[14]})[0];
    if(/GVCN|thống nhất|đồng ý/i.test(parts[0].text)||(shl&&shl!==parts[0].ky))bgh=parts[0];else gvcn=parts[0]}
  /* vnEdu xếp ý kiến GVCN và BGH ở hai ô cạnh nhau (ô trái GVCN, ô phải BGH, cách nhau bằng tab): đọc theo vị trí ô là chắc nhất, ô GVCN chỉ có dòng chấm = chưa nhận xét */
  var o=foot.split(/\t+/),coKy=function(x){return /Người ký:/.test(x||'')};
  if(f.offsetParent&&o.length>1&&!o.slice(2).some(coKy)&&(coKy(o[0])||coKy(o[1])||/[.…]{6,}/.test(o[0]))){
    var doc=function(x){var ks=[],t=String(x||'').replace(/Người ký:\s*([^\n]*)/g,function(a,k){if(k.trim())ks.push(k.trim());return ' '}).replace(/[.…]{3,}/g,' ').replace(/\s+/g,' ').trim();return t?{text:t,ky:ks.join(', ')}:null};
    gvcn=doc(o[0]);bgh=doc(o[1])}
  var kt=s.match(/Tổng số tiết không thực hiện:\s*(\d+)[^(\n]*(\([^)]*\))?/);
  rows.forEach(function(r,k){if(k){r.push('','','');return}r.push(gvcn&&gvcn.text?gvcn.text+' ('+gvcn.ky+')':'',bgh&&bgh.text?bgh.text+' ('+bgh.ky+')':'',kt?(+kt[1]?kt[1]+' '+(kt[2]||''):'0'):'')});
  return {lop:lop,tuan:tuan,rows:rows};
}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function select(c,id){var f=document.querySelector('form[id$="_frm"] table.table');if(f)f.__old=1;
  var rec=c.store.findRecord(c.valueField,id);if(String(c.getValue())===String(id)&&f){f.__old=0;return true}
  c.setValue(id);c.fireEvent('select',c,[rec]);var t0=Date.now();
  while(Date.now()-t0<30000){await wait(300);var t=document.querySelector('form[id$="_frm"] table.table');if(t&&!t.__old&&t.querySelector('td[tiet]')){await wait(200);return true}}
  return false}
var H=['Lớp','Tuần','Thứ, ngày','Buổi','Tiết','Môn học','Tiết PPCT','HS vắng','Vắng có phép','Vắng không phép','Tên bài dạy','Nhận xét','Điểm','Xếp loại','Giáo viên','Ký tên','Phê GVCN','Phê BGH','Tiết không thực hiện','Tuần tham chiếu','Giáo viên chủ nhiệm'];
function count(){return Object.keys(G).length}
/* tên GVCN từng lớp: danh sách lớp (chu_nhiem_id) + danh sách giáo viên của trường – chỉ đọc */
var GVCN=window.__ksdbGvcn=window.__ksdbGvcn||{};
async function layGvcn(){try{if(!window.jQuery||!window.phpviet_nam_hoc)return;var cc=combo('cap'),cap=cc?cc.getValue():2;
  var gvs=await new Promise(function(res){jQuery.ajax({url:'?call=app.sodaubai.serv.so_dau_bai.getDanhSachGiaoVien',data:{cap_hoc:cap,page:1,start:0,limit:2000},type:'get',dataType:'text',success:function(t){try{res(JSON.parse(t))}catch(e){res([])}},error:function(){res([])}})});
  var ten={};(gvs.aRoot||gvs||[]).forEach(function(g){ten[String(g.gv_id)]=g.full_name});
  var ks=cap==1?[1,2,3,4,5]:[6,7,8,9];
  for(var i=0;i<ks.length;i++){var l=await new Promise(function(res){jQuery.ajax({url:'?call=edu.khoi_hoc.getLopByKhoix&nam_hoc='+phpviet_nam_hoc,data:{khoi:ks[i]},type:'get',dataType:'text',success:function(t){try{res(JSON.parse(t))}catch(e){res([])}},error:function(){res([])}})});
    (l.data||l||[]).forEach(function(x){if(x&&x.ten&&ten[String(x.chu_nhiem_id)])GVCN[String(x.ten).replace(/\s+/g,'').toUpperCase()]=ten[String(x.chu_nhiem_id)]})}}catch(e){}}
/* trạng thái ký số (mục Ký số PDF → Danh sách sổ đầu bài), chỉ đọc */
var KY=window.__ksdbKy=window.__ksdbKy||{};
function aj(call,p){return new Promise(function(res,rej){if(window.jQuery)jQuery.ajax({url:'?call='+call,data:p,type:'get',dataType:'json',success:res,error:function(x,s,e){rej(s)}});
  else Ext.Ajax.request({url:'?call='+call,method:'GET',params:p,success:function(r){try{res(JSON.parse(r.responseText))}catch(e){rej(e)}},failure:rej})})}
function kyAll(){var a=[];Object.keys(KY).sort(function(x,y){return x-y}).forEach(function(w){a=a.concat(KY[w])});return a}
function bo(s){return String(s).replace(/ /g,'')}
async function layKySo(w1,w2,tenLop){var cc=combo('cap'),cap=cc?cc.getValue():2,chua=[],tong=0;
  for(var w=w1;w<=w2&&!stop;w++){status('Đang xem trạng thái ký số tuần '+w+'…');var L;
    try{L=await aj('app.kyso.hocba.serv.hoc_ba_dien_tu.danhSachSoDiemTongHop',{object_type:33,khoi_hoc_id:0,lop_id:0,cap_hoc:cap,diem_truong_id:0,hoc_ky:w,giao_vien_id:0,trang_thai_ky:0,role:1,page:1,start:0,limit:500})}catch(e){chua.push(w+' (lỗi)');continue}
    var files=(L&&L.data||[]).filter(function(f){return !tenLop||bo(f.lop)===bo(tenLop)});
    if(!files.length){chua.push(w);delete KY[w];continue}var out=[];
    for(var i=0;i<files.length&&!stop;i++){var f=files[i],D;
      try{D=await aj('app.kyso.hocba.serv.hoc_ba_dien_tu.danhSachKyMonPhu',{id:f.id,lop_hoc_id:f.lop_hoc_id,page:1,start:0,limit:100})}catch(e){continue}
      var mons=D&&D.data||[],thieu=mons.filter(function(m){return +m.status!==1});
      thieu.forEach(function(m){out.push({tuan:w,lop:f.lop,vaitro:'GVBM',gv:m.full_name,mon:m.ten_mon_hoc})});
      if(!thieu.length&&mons.length&&+f.gvcn!==1)out.push({tuan:w,lop:f.lop,vaitro:'GVCN',gv:'',mon:''});
      else if(+f.gvcn===1&&+f.bgh!==1)out.push({tuan:w,lop:f.lop,vaitro:'BGH',gv:'',mon:''});tong++}
    KY[w]=out}
  return {chua:chua,tong:tong}}
function tsv(){var out=[H.join('\t')];Object.keys(G).sort().forEach(function(k){var ref=G[k].ref?'x':'';var cnTen=GVCN[String(G[k].lop||'').replace(/\s+/g,'').toUpperCase()]||'';G[k].rows.forEach(function(r){out.push(r.concat([ref,cnTen]).map(function(v){return String(v==null?'':v).replace(/[\t\r\n]+/g,' ')}).join('\t'))})});var k=kyAll();return out.join('\n')+(k.length?'\n#KYSO\n'+JSON.stringify(k):'')}
function copy(){var s=tsv();var ok=function(){status('Đã chép '+count()+' sổ. Sang trang Kiểm tra sổ đầu bài, bấm “Dán từ vnEdu”.')};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,fb);else fb();
  function fb(){var a=document.createElement('textarea');a.value=s;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}}
var CHECK_URL=BASE;
function send(){if(!count()){status('Chưa gom sổ nào. Bấm “Lấy sổ” trước.');return}
  var s=tsv(),w=window.open(CHECK_URL+'?v='+Date.now(),'_blank')/* luôn mở bản mới nhất, không dùng trang trình duyệt đã lưu */;if(!w){status('Trình duyệt chặn mở cửa sổ mới. Thầy cô dùng nút “Chép để dán”.');return}
  status('Đang gửi sang trang kiểm tra…');var done=false;
  function on(e){if(e.source!==w||e.data!=='ksdb-ready')return;done=true;w.postMessage({type:'ksdb-data',tsv:s,ky:kyAll()},'*');window.removeEventListener('message',on);status('Đã gửi '+count()+' sổ sang trang kiểm tra.')}
  window.addEventListener('message',on);setTimeout(function(){if(!done){window.removeEventListener('message',on);status('Không gửi được. Thầy cô dùng nút “Chép để dán”.')}},30000)}
var P=document.createElement('div');window.__ksdbPanel=P;
P.style.cssText='position:fixed;right:16px;bottom:16px;z-index:999999;background:#fff;color:#142039;border:2px solid #0f3d8c;border-radius:12px;padding:12px 14px;width:330px;font:13px/1.45 Arial,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25)';
P.innerHTML='<b style="font-size:15px;color:#0f3d8c">Lấy sổ đầu bài để kiểm tra</b><a id="kx" style="float:right;cursor:pointer;font-size:16px">✕</a>'+
 '<div style="margin:6px 0;color:#5d6880">Chỉ đọc sổ, không sửa gì trên vnEdu.</div>'+
 '<div>Tuần từ <input id="kt1" style="width:40px"> đến <input id="kt2" style="width:40px"></div>'+
 '<label style="display:block;margin:4px 0"><input type="checkbox" id="kky" checked> Lấy kèm trạng thái ký số (ai chưa ký số sổ đầu bài)</label>'+
 '<label style="display:block;margin:4px 0"><input type="checkbox" id="kref" checked> Lấy kèm tuần trước để so thời khoá biểu (phát hiện GV chưa ghi sổ)</label>'+
 '<div style="margin:4px 0">Lớp: <select id="kl" style="max-width:150px"><option value="">Tất cả lớp</option></select></div>'+
 '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button id="kgo">Lấy sổ</button><button id="ksend" style="font-weight:bold">Gửi sang trang kiểm tra</button><button id="kcp">Chép để dán</button><button id="kclr">Xoá đã gom</button><button id="kstop" style="display:none">Dừng</button></div>'+
 '<div id="kst" style="margin-top:8px;color:#0f7a3d"></div>'+
 '<div style="border-top:1px solid #dfe4ee;margin-top:10px;padding-top:8px"><b style="color:#0f3d8c">Điểm cuối kì → xếp hạng theo khối</b>'+
 '<div style="margin:4px 0">Học kỳ <select id="dhk"><option value="1">Học kỳ 1</option><option value="2">Học kỳ 2</option></select> Khối <select id="dkh"><option value="">Tất cả</option></select></div>'+
 '<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="dgo">Lấy điểm và xếp hạng</button><button id="dsend" style="font-weight:bold">Gửi sang trang xếp hạng</button><button id="dcp">Chép điểm để dán</button></div>'+
 '<div id="dst" style="margin-top:6px;color:#0f7a3d"></div></div>'+
 '<div style="border-top:1px solid #dfe4ee;margin-top:10px;padding-top:8px"><b style="color:#0f3d8c">Kiểm tra chữ ký số sổ đầu bài</b>'+
 '<div style="margin:4px 0">Tuần từ <input id="st1" style="width:40px"> đến <input id="st2" style="width:40px"> Cấp <select id="scap"><option value="2">THCS</option><option value="1">Tiểu học</option></select></div>'+
 '<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="sgo">Lấy trạng thái ký số</button><button id="ssend" style="font-weight:bold">Gửi sang trang kiểm tra ký số</button><button id="scp">Chép để dán</button></div>'+
 '<div id="sst" style="margin-top:6px;color:#0f7a3d"></div></div>'+
 '<div style="border-top:1px solid #dfe4ee;margin-top:10px;padding-top:8px"><b style="color:#0f3d8c">Kết quả môn học &amp; file mẫu nhập điểm</b>'+
 '<div style="margin:4px 0">Học kỳ <select id="thk"><option value="1">HK 1</option><option value="2">HK 2</option></select> Khối <select id="tkh"><option value="">Tất cả</option></select></div>'+
 '<div style="margin:4px 0">Phạm vi <select id="tpv"><option value="toi">Các môn tôi dạy</option><option value="all">Tất cả môn (toàn trường)</option></select></div>'+
 '<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="tgo">Thống kê kết quả</button><button id="tsend" style="font-weight:bold">Gửi sang trang thống kê</button><button id="tmau">Tải file mẫu nhập điểm</button><button id="tcp">Chép để dán</button></div>'+
 '<div id="tst" style="margin-top:6px;color:#0f7a3d"></div></div>';
document.body.appendChild(P);
function $(i){return P.querySelector('#'+i)}
function status(s){$('kst').textContent=s}
var lc=combo('cboLopHoc'),wc=combo('cboTuanHoc');
if(!lc||!wc){status('Để lấy sổ đầu bài: mở mục Sổ đầu bài → Chi tiết sổ đầu bài rồi bấm lại nút. (Phần điểm cuối kì bên dưới dùng được ngay.)');}
else{$('kt1').value=$('kt2').value=wc.getValue();lc.store.each(function(r){var o=document.createElement('option');o.value=r.get(lc.valueField);o.textContent=r.get(lc.displayField);$('kl').appendChild(o)});
  $('kl').value=String(lc.getValue());status('Đã gom '+count()+' sổ.')}
var stop=false;
/* ===== điểm đánh giá cuối kì (ĐĐGck) từ Sổ điểm – chỉ đọc ===== */
var DIEM=window.__ksdbDiem=window.__ksdbDiem||[];
function dst(t){$('dst').textContent=t}
function J(x){try{return typeof x==='string'?JSON.parse(x):x}catch(e){return null}}
function ajx(u,p,m){return new Promise(function(res,rej){jQuery.ajax({url:u,data:p||{},type:m||'get',success:res,error:function(x,s){rej(s)}})})}
var NH=window.phpviet_nam_hoc;var capNow=(combo('cap')&&combo('cap').getValue())||2;
(capNow==1?[1,2,3,4,5]:[6,7,8,9]).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent='Khối '+k;$('dkh').appendChild(o)});
function docCk(h,lop,khoi,mon){var th=(h.match(/<thead>([\s\S]*?)<\/thead>/)||[])[1]||'';var m=th.match(/b='(\d+)'[^>]*cn='ĐĐGck'/)||th.match(/cn='ĐĐGck'[^>]*b='(\d+)'/);if(!m)return 0;var b=m[1];
  var tb=(h.match(/<tbody>([\s\S]*?)<\/tbody>/)||[])[1]||'';var d=document.createElement('tbody');d.innerHTML=tb.replace(/<script[\s\S]*?<\/script>/gi,'');var n=0;
  [].forEach.call(d.querySelectorAll('tr'),function(tr){var td=tr.children;if(td.length<5)return;var sp=tr.querySelector('.input_diem[b="'+b+'"][c="1"]');var v=sp?txt(sp):'';
    DIEM.push([khoi,lop,txt(td[1]),(txt(td[2])+' '+txt(td[3])).trim(),txt(td[4]),mon,v]);n++});return n}
async function layDiem(){if(!window.jQuery||!NH){dst('Không đọc được năm học trên trang vnEdu.');return}stop=false;DIEM.length=0;
  var hk=$('dhk').value,ks=$('dkh').value?[+$('dkh').value]:(capNow==1?[1,2,3,4,5]:[6,7,8,9]);$('dgo').disabled=true;$('kstop').style.display='';var lops=[];
  for(var i=0;i<ks.length;i++){var l=J(await ajx('?call=edu.khoi_hoc.getLopByKhoix&nam_hoc='+NH,{khoi:ks[i]}));(l&&(l.data||l)||[]).forEach(function(x){if(+x.khoi===ks[i])lops.push({id:x.id,ten:x.ten,khoi:ks[i]})})}
  var nlop=0,nmon=0;
  for(var a=0;a<lops.length&&!stop;a++){var L=lops[a];var mons=J(await ajx('?call=edu.so_diem.getMon&nam_hoc='+NH,{lop_id:L.id,iLopId:L.id,lop_hoc_id:L.id,hoc_ky_id:hk}))||[];
    for(var b=0;b<mons.length&&!stop;b++){dst('Năm học '+NH+'-'+(+NH+1)+', HK'+hk+': lớp '+L.ten+' ('+(a+1)+'/'+lops.length+'), môn '+mons[b].ten+'…');
      try{var h=await ajx('?load=edu.so_diem.nhap',{winid:'ksdbdiem',nam_hoc:NH,iLopId:L.id,iKhoi:L.khoi,iMonHocId:mons[b].id,iHocKyId:hk,thang:0,muc:'',dot_diem_id:0,dot_diem_data:'',dot_id:0,dm_cua_mon_hoc:0,dm_cua_khoi_hoc:0,dm_cua_toi:0},'POST');
        if(docCk(h,L.ten,L.khoi,mons[b].ten))nmon++}catch(e){}}
    nlop++}
  $('dgo').disabled=false;$('kstop').style.display='none';
  var co=DIEM.filter(function(r){return r[6]!==''}).length;
  dst((stop?'Đã dừng. ':'Xong! ')+nlop+' lớp, '+nmon+' sổ môn, '+co+' điểm cuối kì.'+(co?' Đang mở trang xếp hạng…':' Chưa có điểm cuối kì (học kỳ chưa kết thúc?).'));if(co)guiDiem()}
function diemTsv(){return [['Khối','Lớp','Mã HS','Họ và tên','Ngày sinh','Môn','ĐĐGck'].join('\t')].concat(DIEM.map(function(r){return r.map(function(v){return String(v==null?'':v).replace(/[\t\r\n]+/g,' ')}).join('\t')})).join('\n')}
function guiDiem(){var t=diemTsv(),w=window.open(BASE+'xep-hang.html','_blank');if(!w){dst('Trình duyệt chặn mở cửa sổ mới. Dùng nút “Chép điểm để dán”.');return}var done=false;
  function on(e){if(e.source!==w||e.data!=='ksdb-ready')return;done=true;w.postMessage({type:'ksdb-diem',tsv:t,nam:NH,hk:$('dhk').value},'*');window.removeEventListener('message',on);dst('Đã gửi '+DIEM.length+' dòng điểm sang trang xếp hạng.')}
  window.addEventListener('message',on);setTimeout(function(){if(!done){window.removeEventListener('message',on);dst('Không gửi được. Dùng nút “Chép điểm để dán”.')}},30000)}
function chepDiem(){if(!DIEM.length){dst('Chưa lấy điểm. Bấm “Lấy điểm và xếp hạng” trước.');return}var t=diemTsv();
  var ok=function(){dst('Đã chép '+DIEM.length+' dòng điểm. Sang trang Xếp hạng, bấm “Dán từ vnEdu”.')};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();
  function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}}
$('kx').onclick=function(){P.style.display='none'};
$('kclr').onclick=function(){for(var k in G)delete G[k];for(var q in KY)delete KY[q];status('Đã xoá. Đã gom 0 sổ.')};
$('kstop').onclick=function(){stop=true};
/* ===== kiểm tra chữ ký số: lấy đủ trạng thái (đã ký và chưa ký) – chỉ đọc ===== */
var KYS=window.__ksdbKys=window.__ksdbKys||{rows:[],tuan:[]};
function sst(t){$('sst').textContent=t}
if(wc){$('st1').value=$('st2').value=wc.getValue()}$('scap').value=String(capNow==1?1:2);
async function layKySoDu(){stop=false;var w1=+$('st1').value,w2=+$('st2').value||w1;if(!w1){sst('Gõ số tuần cần kiểm tra.');return}if(w2<w1){var x=w1;w1=w2;w2=x}
  var cap=$('scap').value;KYS.rows=[];KYS.tuan=[];KYS.lops=[];
  /* danh sách tất cả lớp của cấp để biết lớp nào chưa có file ký số */
  try{var ks=cap==1?[1,2,3,4,5]:[6,7,8,9];for(var q=0;q<ks.length;q++){var ll=J(await ajx('?call=edu.khoi_hoc.getLopByKhoix&nam_hoc='+NH,{khoi:ks[q]}));(ll&&(ll.data||ll)||[]).forEach(function(x){if(+x.khoi===ks[q])KYS.lops.push(x.ten)})}}catch(e){}$('sgo').disabled=true;$('kstop').style.display='';
  for(var w=w1;w<=w2&&!stop;w++){sst('Đang xem tuần '+w+'…');var L;
    try{L=await aj('app.kyso.hocba.serv.hoc_ba_dien_tu.danhSachSoDiemTongHop',{object_type:33,khoi_hoc_id:0,lop_id:0,cap_hoc:cap,diem_truong_id:0,hoc_ky:w,giao_vien_id:0,trang_thai_ky:0,role:1,page:1,start:0,limit:500})}catch(e){KYS.tuan.push({tuan:w,so:0,loi:1});continue}
    var files=L&&L.data||[];KYS.tuan.push({tuan:w,so:files.length});
    for(var i=0;i<files.length&&!stop;i++){var f=files[i],D;sst('Tuần '+w+': lớp '+f.lop+' ('+(i+1)+'/'+files.length+')…');
      try{D=await aj('app.kyso.hocba.serv.hoc_ba_dien_tu.danhSachKyMonPhu',{id:f.id,lop_hoc_id:f.lop_hoc_id,page:1,start:0,limit:100})}catch(e){continue}
      var mons=(D&&D.data||[]).map(function(m){return {gv:m.full_name,mon:m.ten_mon_hoc,ky:+m.status===1?1:0,ngay:+m.status===1?(m.updated_date||m.created_date||''):''}});
      var cn=mons.filter(function(m){return /sinh ho[aạ]t/i.test(m.mon)})[0];
      KYS.rows.push({tuan:w,lop:f.lop,file:f.full_name,somon:f.so_mon_ky,mons:mons,gvcn:+f.gvcn===1?1:0,gvcnTen:f.gvcn_name||(cn?cn.gv:''),bgh:+f.bgh===1?1:0,qs:+f.quansinh===1?1:0,taoLuc:f.ngay_tao||'',banSo:f.version,ttVnedu:String(f.str_status||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()})}}
  $('sgo').disabled=false;$('kstop').style.display='none';
  var chuaGoi=KYS.tuan.filter(function(t){return !t.so}).map(function(t){return t.tuan});
  sst((stop?'Đã dừng. ':'Xong! ')+KYS.rows.length+' sổ'+(chuaGoi.length?' (tuần '+chuaGoi.join(', ')+' chưa có file – BGH chưa đóng gói)':'')+'. Bấm “Gửi sang trang kiểm tra ký số”.')}
function kysJson(){return JSON.stringify({nam:NH,cap:$('scap').value,tuan:KYS.tuan,rows:KYS.rows,lops:KYS.lops||[]})}
function guiKySo(){if(!KYS.rows.length&&!KYS.tuan.length){sst('Chưa lấy dữ liệu. Bấm “Lấy trạng thái ký số” trước.');return}
  var t=kysJson(),w=window.open(BASE+'ky-so.html','_blank');if(!w){sst('Trình duyệt chặn mở cửa sổ mới. Dùng nút “Chép để dán”.');return}var done=false;
  function on(e){if(e.source!==w||e.data!=='ksdb-ready')return;done=true;w.postMessage({type:'ksdb-kyso',json:t},'*');window.removeEventListener('message',on);sst('Đã gửi '+KYS.rows.length+' sổ sang trang kiểm tra ký số.')}
  window.addEventListener('message',on);setTimeout(function(){if(!done){window.removeEventListener('message',on);sst('Không gửi được. Dùng nút “Chép để dán”.')}},30000)}
function chepKySo(){if(!KYS.rows.length&&!KYS.tuan.length){sst('Chưa lấy dữ liệu.');return}var t='#KYSO-DU\n'+kysJson();var ok=function(){sst('Đã chép. Sang trang Kiểm tra ký số, bấm “Dán từ vnEdu”.')};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();
  function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}}
/* ===== kết quả môn học (đọc sổ điểm) + file mẫu nhập điểm (file xuất của vnEdu) – chỉ đọc ===== */
var TK=window.__ksdbTk=window.__ksdbTk||{rows:[],ds:[]};
function tst(t){$('tst').textContent=t}
(capNow==1?[1,2,3,4,5]:[6,7,8,9]).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent='Khối '+k;$('tkh').appendChild(o)});
function hocSoDiem(h){var th=(h.match(/<thead>([\s\S]*?)<\/thead>/)||[])[1]||'';var gv=((h.match(/Giáo viên dạy:([\s\S]{0,300}?)<\/td>/)||[])[1]||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\+\s*\d+\s*GV được ủy quyền/,'').replace(/\s+/g,' ').trim();
  var qh=((h.match(/Quyền hạn:([\s\S]{0,200}?)<\/td>/)||[])[1]||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
  /* chỉ tính là "môn tôi dạy" khi câu nói về chính người đăng nhập ("Bạn là GVBM", "Bạn được ủy quyền…"); dòng kiểu "+2 GV được ủy quyền nhập" nói về người khác thì không tính */
  var toi=/Bạn\s+là\s+(giáo viên bộ môn|GVBM)/i.test(qh)||/Bạn\s+(đã\s+)?được\s+(ủy|uỷ)\s+quyền/i.test(qh);var ntx=(th.match(/cn='ĐĐGtx'/g)||[]).length;return {gv:gv,toi:toi,ntx:ntx,qh:qh}}
async function quetMon(lamGi){stop=false;var hk=$('thk').value,pv=$('tpv').value,ks=$('tkh').value?[+$('tkh').value]:(capNow==1?[1,2,3,4,5]:[6,7,8,9]);
  TK.rows=[];TK.ds=[];TK.boQua=0;$('tgo').disabled=$('tmau').disabled=true;$('kstop').style.display='';var lops=[];
  for(var i=0;i<ks.length;i++){var l=J(await ajx('?call=edu.khoi_hoc.getLopByKhoix&nam_hoc='+NH,{khoi:ks[i]}));(l&&(l.data||l)||[]).forEach(function(x){if(+x.khoi===ks[i])lops.push({id:x.id,ten:x.ten,khoi:ks[i]})})}
  for(var a=0;a<lops.length&&!stop;a++){var L=lops[a];var mons=J(await ajx('?call=edu.so_diem.getMon&nam_hoc='+NH,{lop_id:L.id,iLopId:L.id,lop_hoc_id:L.id,hoc_ky_id:hk}))||[];
    for(var b=0;b<mons.length&&!stop;b++){var M=mons[b];tst('HK'+hk+': lớp '+L.ten+' ('+(a+1)+'/'+lops.length+'), môn '+M.ten+'…');var h;
      try{h=await ajx('?load=edu.so_diem.nhap',{winid:'ksdbtk',nam_hoc:NH,iLopId:L.id,iKhoi:L.khoi,iMonHocId:M.id,iHocKyId:hk,thang:0,muc:'',dot_diem_id:0,dot_diem_data:'',dot_id:0,dm_cua_mon_hoc:0,dm_cua_khoi_hoc:0,dm_cua_toi:0},'POST')}catch(e){continue}
      var inf=hocSoDiem(h);if(pv==='toi'&&!inf.toi){TK.boQua=(TK.boQua||0)+1;continue}TK.ds.push({lop:L.ten,lopId:L.id,khoi:L.khoi,mon:M.ten,monId:M.id,gv:inf.gv,qh:inf.qh});
      if(lamGi!=='tk')continue;
      var tb=(h.match(/<tbody>([\s\S]*?)<\/tbody>/)||[])[1]||'';var d=document.createElement('tbody');d.innerHTML=tb.replace(/<script[\s\S]*?<\/script>/gi,'');
      [].forEach.call(d.querySelectorAll('tr'),function(tr){var td=tr.children;if(td.length<6)return;var g=function(bb,cc){var sp=tr.querySelector('.input_diem[b="'+bb+'"][c="'+cc+'"]');return sp?txt(sp):''};
        var tx=[];for(var c=1;c<=Math.max(inf.ntx,1);c++)tx.push(g(2,c));var dtb=td[5+Math.max(inf.ntx,0)+2];
        TK.rows.push([L.khoi,L.ten,M.ten,inf.gv,txt(td[1]),(txt(td[2])+' '+txt(td[3])).trim(),tx.join(';'),g(3,1),g(4,1),dtb?txt(dtb):''])})}}
  $('tgo').disabled=$('tmau').disabled=false;$('kstop').style.display='none';return !stop}
function tkTsv(){return [['Khối','Lớp','Môn','Giáo viên','Mã HS','Họ và tên','ĐĐGtx','ĐĐGgk','ĐĐGck','ĐTBmhk'].join('\t')].concat(TK.rows.map(function(r){return r.map(function(v){return String(v==null?'':v).replace(/[\t\r\n]+/g,' ')}).join('\t')})).join('\n')}
async function thongKe(){var ok=await quetMon('tk');var n=TK.ds.length;tst((ok?'Xong! ':'Đã dừng. ')+n+' sổ lớp–môn, '+TK.rows.length+' dòng học sinh.'+(n?' Đang mở trang thống kê…':($('tpv').value==='toi'?' Không thấy môn nào thầy cô dạy (chọn Phạm vi “Tất cả môn” nếu cần).':'')));if(n)guiTk()}
function guiTk(){if(!TK.rows.length){tst('Chưa có dữ liệu. Bấm “Thống kê kết quả” trước.');return}var t=tkTsv(),w=window.open(BASE+'thong-ke-diem.html','_blank');if(!w){tst('Trình duyệt chặn mở cửa sổ mới. Dùng nút “Chép để dán”.');return}var done=false;
  function on(e){if(e.source!==w||e.data!=='ksdb-ready')return;done=true;w.postMessage({type:'ksdb-tk',tsv:t,nam:NH,hk:$('thk').value},'*');window.removeEventListener('message',on);tst('Đã gửi '+TK.rows.length+' dòng sang trang thống kê.')}
  window.addEventListener('message',on);setTimeout(function(){if(!done){window.removeEventListener('message',on);tst('Không gửi được. Dùng nút “Chép để dán”.')}},30000)}
function chepTk(){if(!TK.rows.length){tst('Chưa có dữ liệu.');return}var t='#KQMH '+NH+' '+$('thk').value+'\n'+tkTsv();var ok=function(){tst('Đã chép. Sang trang Thống kê kết quả, bấm “Dán từ vnEdu”.')};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}}
function napJs(src){return new Promise(function(res,rej){if(window.JSZip)return res();var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
/* JSZip riêng của nút: trang vnEdu có thể có JSZip bản cũ (không có generateAsync) hoặc define() kiểu AMD — nạp bản 3.10.1 riêng, trả lại biến cũ cho vnEdu */
function napZip(){if(window.__ksdbZip)return Promise.resolve(window.__ksdbZip);
  if(window.JSZip&&window.JSZip.prototype&&window.JSZip.prototype.generateAsync){window.__ksdbZip=window.JSZip;return Promise.resolve(window.JSZip)}
  return new Promise(function(res,rej){var cu=window.JSZip,df=window.define,ex=window.exports,md=window.module;window.JSZip=undefined;window.define=undefined;window.exports=undefined;window.module=undefined;
    function tra(){var Z=window.JSZip;window.JSZip=cu;window.define=df;window.exports=ex;window.module=md;return Z}
    var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload=function(){var Z=tra();if(Z&&Z.prototype.generateAsync){window.__ksdbZip=Z;res(Z)}else rej(new Error('JSZip'))};s.onerror=function(){tra();rej(new Error('mạng'))};document.head.appendChild(s)})}
/* vnEdu ghi đè biến URL của trình duyệt → lấy URL gốc (webkitURL / khung iframe trống), không được thì dùng data: */
function urlGoc(){var c=[window.URL,window.webkitURL];for(var i=0;i<c.length;i++)if(c[i]&&typeof c[i].createObjectURL==='function')return c[i];
  try{if(!window.__ksdbIf){var f=document.createElement('iframe');f.style.display='none';document.body.appendChild(f);window.__ksdbIf=f}var U=window.__ksdbIf.contentWindow.URL;if(U&&typeof U.createObjectURL==='function')return U}catch(e){}return null}
function linkTai(blob){var U=urlGoc();if(U){try{return Promise.resolve(U.createObjectURL(blob))}catch(e){}}
  return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=function(){rej(new Error('không đọc được file'))};r.readAsDataURL(blob)})}
function boLink(h){if(/^blob:/.test(h)){var U=urlGoc();try{U&&U.revokeObjectURL(h)}catch(e){}}}
async function taiMau(){var ok=await quetMon('mau');if(!TK.ds.length){tst('Không thấy sổ nào để tải'+($('tpv').value==='toi'?' (không thấy môn thầy cô dạy).':'.'));return}
  var ZIP;try{ZIP=await napZip()}catch(e){tst('Không tải được thư viện nén file.');return}
  var z=new ZIP(),hk=$('thk').value,n=0;$('tmau').disabled=true;
  for(var i=0;i<TK.ds.length&&!stop;i++){var x=TK.ds[i];tst('Đang tải file mẫu '+x.lop+' – '+x.mon+' ('+(i+1)+'/'+TK.ds.length+')…');
    var u='?call=edu.so_diem.export&name='+encodeURIComponent(x.lop+'-'+x.mon+'-Học kỳ '+hk+' - Sổ điểm')+'&action=xml&winid=ksdbtk&nam_hoc='+NH+'&iLopId='+x.lopId+'&iKhoi='+x.khoi+'&iMonHocId='+x.monId+'&iHocKyId='+hk+'&thang=0&dot_id=0&my_token='+window.myToken+'&app_nam_hoc='+NH;
    try{var r=await fetch(u,{credentials:'include'});var b=await r.arrayBuffer();var u8=new Uint8Array(b);if(u8[0]===0xD0||u8[0]===0x50){z.file((x.lop+'_'+x.mon+'_HK'+hk).replace(/[\\\/:*?"<>|]/g,'-')+'.xls',b);n++}}catch(e){}}
  $('tmau').disabled=false;if(!n){tst('Không tải được file nào.');return}
  z.file('Danh-sach-so-da-tai.txt','﻿Lớp\tMôn\tGiáo viên\tQuyền hạn (vnEdu)\r\n'+TK.ds.map(function(x){return [x.lop,x.mon,x.gv,x.qh||''].join('\t')}).join('\r\n'));
  var blob=await z.generateAsync({type:'blob'});var a=document.createElement('a');a.href=await linkTai(blob);a.download='File-mau-nhap-diem_HK'+hk+'_'+n+'-so.zip';document.body.appendChild(a);a.click();setTimeout(function(){boLink(a.href);a.remove()},3000);
  tst('Đã tải '+n+' file mẫu (nén zip)'+($('tpv').value==='toi'&&TK.boQua?', bỏ qua '+TK.boQua+' sổ không phải môn thầy cô dạy':'')+'. Điền điểm rồi nhập lại bằng nút Nhập từ Excel trong Sổ điểm của vnEdu.')}
$('tgo').onclick=thongKe;$('tsend').onclick=guiTk;$('tcp').onclick=chepTk;$('tmau').onclick=function(){taiMau().catch(function(e){$('tmau').disabled=false;$('tgo').disabled=false;tst('Lỗi khi tạo file zip: '+((e&&e.message)||e)+'. Chụp dòng này gửi người làm phần mềm.')})};
$('sgo').onclick=layKySoDu;$('ssend').onclick=guiKySo;$('scp').onclick=chepKySo;
$('kcp').onclick=copy;$('ksend').onclick=send;$('dgo').onclick=layDiem;$('dcp').onclick=chepDiem;$('dsend').onclick=function(){if(!DIEM.length){dst('Chưa lấy điểm. Bấm “Lấy điểm và xếp hạng” trước.');return}guiDiem()};
$('kgo').onclick=async function(){if(!lc||!wc)return;stop=false;if(!Object.keys(GVCN).length){status('Đang lấy tên GVCN các lớp…');await layGvcn()}var w1=+$('kt1').value||wc.getValue(),w2=+$('kt2').value||w1;if(w2<w1){var x=w1;w1=w2;w2=x}
  var lops=$('kl').value?[$('kl').value]:lc.store.getRange().map(function(r){return r.get(lc.valueField)});
  $('kgo').disabled=true;$('kstop').style.display='';var w0=$('kref').checked&&w1>1?w1-1:w1;var n=0,tot=(w2-w0+1)*lops.length,err=0;
  for(var w=w0;w<=w2&&!stop;w++){var isRef=w<w1;if(!(await select(wc,w))){err++;continue}
    for(var i=0;i<lops.length&&!stop;i++){status('Đang đọc tuần '+w+', lớp '+lc.store.findRecord(lc.valueField,lops[i]).get(lc.displayField)+' ('+(++n)+'/'+tot+')…');
      if(!(await select(lc,lops[i]))){err++;continue}var d=grab();if(d&&d.rows.length){var key=d.lop+'|'+String(d.tuan).padStart(2,'0');d.ref=isRef&&!(G[key]&&!G[key].ref);G[key]=d}}}
  var kq=null;if($('kky').checked&&!stop){var tl=$('kl').value?lc.store.findRecord(lc.valueField,$('kl').value).get(lc.displayField):'';try{kq=await layKySo(w1,w2,tl)}catch(e){kq=null}}
  $('kgo').disabled=false;$('kstop').style.display='none';
  status((stop?'Đã dừng. ':'Xong! ')+'Đã gom '+count()+' sổ'+(err?' ('+err+' lần tải lỗi)':'')+(kq?'; ký số: '+kq.tong+' sổ, '+kyAll().length+' chỗ chưa ký'+(kq.chua.length?' (tuần '+kq.chua.join(', ')+' chưa có file ký số – BGH chưa đóng gói)':''):'')+'. Bấm “Gửi sang trang kiểm tra”.')};
})();
