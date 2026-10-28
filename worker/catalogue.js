// Internal fulfilment labels are never returned by the customer API.
export function customerCatalogue(rows) {
  return rows.map(p => {
    if (!['hyderabad', 'bombay'].includes(p.fulfilmentSource)) throw Error('Unknown fulfilment source');
    const {id,name,cat,img,purity,weight,occasion,collection,desc,material,images}=p;
    return {id,name,cat,img,purity,weight,netWeight:weight,grossWeight:null,stoneCarats:null,occasion,collection,desc,material,images,
      delivery:p.fulfilmentSource==='hyderabad'
        ? {minDays:3,maxDays:5,hyderabadOnly:true}
        : {minDays:10,maxDays:15,hyderabadOnly:false}};
  });
}
