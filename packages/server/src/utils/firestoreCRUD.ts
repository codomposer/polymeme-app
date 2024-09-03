import {
    collection,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    deleteDoc,
    QuerySnapshot,
    getDocs
} from "firebase/firestore";
import { z } from "zod";

import crypto from "crypto";
import { db } from "./firebase";

// REMOVE THIS LATER
function generateRandomString(length: number) {
    return crypto.randomBytes(length).toString("hex").slice(0, length);
}

export class FirestoreCRUD {
    collection: any;
    schema: z.ZodObject<any, any>;
    constructor(collectionPath: string, schema: z.ZodObject<any, any>) {
        this.collection = collection(db, collectionPath);
        this.schema = schema;
    }

    async create(id: string, data: any, fake = false) {
        console.log("id", id, data);
        const validatedData = this.schema.parse(data);
        fake === true
            ? await setDoc(
                doc(this.collection, `FAKETX-${generateRandomString(16)}`),
                data
            )
            : await setDoc(doc(this.collection, id), validatedData);
        return validatedData;
    }

    async get(id: string) {
        const docRef = doc(this.collection, id);
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) return undefined;
        return docSnap.data();
    }

    async update(id: string, data: any) {
        const partialSchema = this.schema.partial();
        const validatedData = partialSchema.parse(data);
        const docRef = doc(this.collection, id);
        await updateDoc(docRef, validatedData);
        data.updatedAt = new Date();
        const updatedDoc = await getDoc(docRef);
        return updatedDoc.data();
    }

    async delete(id: string) {
        const docRef = doc(this.collection, id);
        await deleteDoc(docRef);
    }

    async getAll(): Promise<any[]> {
        const querySnapshot: QuerySnapshot = await getDocs(this.collection);
        return querySnapshot.docs.map(doc => doc.data());
    }
}