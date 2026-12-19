import { db }
from "../firebase-config.js";

import {

    collection,

    query,

    where,

    getDocs

}
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


export async function obtenerConductores(){

    const consulta = query(

        collection(db,"usuarios"),

        where("tipo","==","conductor"),

        where("estadoServicio","==","disponible")

    );

    const snapshot = await getDocs(

        consulta

    );

    const conductores = [];

    snapshot.forEach(docSnap=>{
        const data = docSnap.data();
        const vence = data.suscripcion?.venceEn?.toDate?.();
        const suscripcionVigente = data.suscripcion?.estado === "activa" && vence && vence > new Date();
        if(data.estadoCuenta === "activo" && data.verificado === true && suscripcionVigente){
            conductores.push({ id: docSnap.id, ...data });
        }
    });


    console.log(conductores);
    return conductores;

}
