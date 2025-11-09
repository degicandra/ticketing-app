
const FLOORS_KEY='floors';
const CATS_KEY='categories';
const LOCS_KEY='locationsV2'; // store objects: { name, floor }

function _seed(){
  if(!localStorage.getItem(FLOORS_KEY)){
    localStorage.setItem(FLOORS_KEY, JSON.stringify(['Lantai 1','Lantai 2','Lantai 3','Lantai 4','Lantai 5']));
  }
  if(!localStorage.getItem(CATS_KEY)){
    localStorage.setItem(CATS_KEY, JSON.stringify(['Hardware','Software','Internet','Telepon','Lainnya']));
  }
  if(!localStorage.getItem(LOCS_KEY)){
    const seed = [
      { name:'Lobby', floor:'Lantai 1' },
      { name:'Gudang', floor:'Lantai 1' },
      { name:'Ruang Finance', floor:'Lantai 2' },
      { name:'Ruang HR', floor:'Lantai 2' },
      { name:'Meeting Room 1', floor:'Lantai 3' }
    ];
    localStorage.setItem(LOCS_KEY, JSON.stringify(seed));
  } else {
    try{
      const val = JSON.parse(localStorage.getItem(LOCS_KEY));
      if(Array.isArray(val) && typeof val[0]==='string'){
        const migrated = val.map((name)=>({ name, floor:'Lantai 1' }));
        localStorage.setItem(LOCS_KEY, JSON.stringify(migrated));
      }
    }catch{}
  }
}

function _get(key){ _seed(); try{ return JSON.parse(localStorage.getItem(key)||'[]'); }catch{ return []; } }
function _save(key,list){ localStorage.setItem(key, JSON.stringify(list)); }

export const getFloors=()=>_get(FLOORS_KEY);
export const createFloor=(n)=>{ const list=getFloors(); if(!n) throw new Error('Nama wajib'); if(list.includes(n)) throw new Error('Nama sudah ada'); list.push(n); _save(FLOORS_KEY,list); return n; };
export const updateFloor=(o,n)=>{ const list=getFloors(); const idx=list.indexOf(o); if(idx===-1) throw new Error('Data tidak ditemukan'); if(!n) throw new Error('Nama baru wajib'); if(o!==n && list.includes(n)) throw new Error('Nama sudah ada'); list[idx]=n; _save(FLOORS_KEY,list); return true; };
export const deleteFloor=(n)=>{ const list=getFloors(); const next=list.filter(x=>x!==n); _save(FLOORS_KEY,next); return true; };

export const getCategories=()=>_get(CATS_KEY);
export const createCategory=(n)=>{ const list=getCategories(); if(!n) throw new Error('Nama wajib'); if(list.includes(n)) throw new Error('Nama sudah ada'); list.push(n); _save(CATS_KEY,list); return n; };
export const updateCategory=(o,n)=>{ const list=getCategories(); const idx=list.indexOf(o); if(idx===-1) throw new Error('Data tidak ditemukan'); if(!n) throw new Error('Nama baru wajib'); if(o!==n && list.includes(n)) throw new Error('Nama sudah ada'); list[idx]=n; _save(CATS_KEY,list); return true; };
export const deleteCategory=(n)=>{ const list=getCategories(); const next=list.filter(x=>x!==n); _save(CATS_KEY,next); return true; };

export const getLocations=()=>_get(LOCS_KEY);
export const getLocationsByFloor=(floor)=>{ return getLocations().filter(l=> l.floor===floor); };
export const createLocation=(name,floor)=>{
  if(!name) throw new Error('Nama lokasi wajib');
  if(!floor) throw new Error('Lantai wajib');
  const list=getLocations();
  if(list.some(l=> l.name===name && l.floor===floor)) throw new Error('Lokasi sudah ada di lantai ini');
  list.push({ name, floor }); _save(LOCS_KEY,list); return { name, floor };
};
export const updateLocation=(oldName, oldFloor, patch)=>{
  const list=getLocations();
  const idx=list.findIndex(l=> l.name===oldName && l.floor===oldFloor);
  if(idx===-1) throw new Error('Lokasi tidak ditemukan');
  const next={ ...list[idx], ...patch };
  if(!next.name || !next.floor) throw new Error('Nama & lantai wajib');
  if(list.some((l,i)=> i!==idx && l.name===next.name && l.floor===next.floor)) throw new Error('Lokasi dengan nama & lantai tersebut sudah ada');
  list[idx]=next; _save(LOCS_KEY,list); return next;
};
export const deleteLocation=(name,floor)=>{ const list=getLocations(); const next=list.filter(l=> !(l.name===name && l.floor===floor)); _save(LOCS_KEY,next); return true; };
