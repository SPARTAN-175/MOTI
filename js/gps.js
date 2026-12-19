import { auth, db, rtdb }
from "./firebase-config.js";

import { ref, set } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
    onAuthStateChanged
}
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {

    doc,

    getDoc,

    updateDoc

}
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


onAuthStateChanged(

    auth,

    (user)=>{

        if(!user) return;

        iniciarGPS(user.uid);

    }

);

let ultimaActualizacion = 0;

let intervaloActualizacion = 30000;

function iniciarGPS(uid){

    if(!("geolocation" in navigator)){

        console.log(
            "GPS no compatible"
        );

        return;

    }

    navigator.geolocation.watchPosition(

        async(position)=>{

            const lat =
            position.coords.latitude;

            const lng =
            position.coords.longitude;

            const ahora = Date.now();

const usuarioDoc =
await getDoc(

    doc(
        db,
        "usuarios",
        uid
    )

);

const usuario =
usuarioDoc.data();

intervaloActualizacion =

usuario.estadoServicio === "en_viaje"

?

5000

:

30000;

if(

    ahora - ultimaActualizacion

    <

    intervaloActualizacion

){

    return;

}

ultimaActualizacion = ahora;

            const locationPayload = {
                latitud: lat,
                longitud: lng,
                lat: lat,
                lng: lng,
                accuracy: position.coords.accuracy || null,
                actualizadoEn: Date.now()
            };

            // RTDB se usa como canal ligero de ubicación en vivo.
            if(rtdb){
                await set(ref(rtdb, `ubicacionesConductores/${uid}`), locationPayload);
            }

            // Se conserva una copia resumida en Firestore por compatibilidad
            // con las pantallas heredadas de seguimiento.
            await updateDoc(doc(db, "usuarios", uid), {
                latitud: lat,
                longitud: lng,
                ultimaUbicacion: new Date().toISOString()
            });

            console.log(
    "📍 GPS",
    auth.currentUser?.uid,
    lat,
    lng
);

        },

        (error)=>{

            console.error(error);

        },

        {

            enableHighAccuracy:true,

            maximumAge:5000,

            timeout:10000

        }

    );

}
