/**
* import {onCall} from "firebase-functions/v2/https";
* See a full list of supported triggers at https://firebase.google.com/docs/functions
*/
// import {onDocumentWritten} from "firebase-functions/v2/firestore";
// import * as functions from 'firebase/functions'
import {setGlobalOptions} from "firebase-functions";
// import {onRequest} from "firebase-functions/https";
import * as admin from "firebase-admin";
// import * as logger from "firebase-functions/logger";
import Typesense from "typesense";
import {onRequest} from "firebase-functions/https";



const client = new Typesense.Client({
  nodes: [{host: "xxxx.typesense.net", port: 443, protocol: "https"}],
  apiKey: "tTTUVLzht0Lbncb9YPgHklKUMoXzFMEJ",
  connectionTimeoutSeconds: 2,
});
admin.initializeApp();
const db = admin.firestore();
// https://firebase.google.com/docs/functions/typescript
async function syncCollectionToTypesense(collectionName: string) {
  const snapshot = await db.collection(collectionName).get();
  const documents: any[] = [];
  snapshot.forEach((doc) => {
    documents.push({
      id: doc.id, // must have unique id
      ...doc.data(),
    });
  });
  await client.collections(collectionName).documents().import(documents, {
    action: "upsert",
  });
  console.log(`✅ Synced ${documents.length} docs from ${collectionName}`);
}


export const bulkSync = onRequest(async (req, res) => {
  try {
    await syncCollectionToTypesense("products");
    //   await syncCollectionToTypesense("users");
    res.send("✅ Bulk sync completed!");
  } catch (err) {
    console.error("❌ Sync failed", err);
    res.status(500).send("Sync failed. Check logs.");
  }
});


// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({maxInstances: 10});

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });
// export const addDocumentToTypesense =
//   onDocumentWritten("/messages",async (event) => {
// Grab the current value of what was written to Firestore.
// const original = event.data?.after.data();

// Access the parameter `{documentId}` with `event.params`
// logger.log("Uppercasing", event.params.documentId, original);

// const uppercase = original?.toUpperCase();

// You must return a Promise when performing
// asynchronous tasks inside a function
// such as writing to Firestore.
// Setting an 'uppercase' field in Firestore document returns a Promise.
//     return await event.data?.before.ref.set({uppercase}, {merge: true});
// });

//   } )
//     const data = snap.data();

//     await client.collections("products").documents().upsert({
//       id: context.params.productId,
//       ...data,
//     });

//     console.log("Document added to Typesense:", context.params.productId);
//   });
//   onDocumentCreated("/messages/{documentId}", (event) => {
//     // Grab the current value of what was written to Firestore.
//     const original = event.data.data().original;
// Listens for new messages added to /messages/:documentId/original
// and saves an uppercased version of the message
// to /messages/:documentId/uppercase
// exports.makeuppercase = onDocumentCreated("/messages/{documentId}", (event) => {
// Grab the current value of what was written to Firestore.
// const original = event.data.data().original;

// Access the parameter `{documentId}` with `event.params`
// logger.log("Uppercasing", event.params.documentId, original);

// const uppercase = original.toUpperCase();

// You must return a Promise when performing
// asynchronous tasks inside a function
// such as writing to Firestore.
// Setting an 'uppercase' field in Firestore document returns a Promise.
//     return event.data.ref.set({uppercase}, {merge: true});
//   });
