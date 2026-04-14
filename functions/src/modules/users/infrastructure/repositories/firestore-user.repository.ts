import { Firestore } from "firebase-admin/firestore";
import { UserRepository } from "../../domain/repositories/user.repository.js";
import { User } from "../../domain/entities/user.entity.js";
import { getFirestoreClient } from "../../../../config/firestore.js";
import { UserMapper } from "../mappers/user.mapper.js";

const COLLECTION = "users";

export class FirestoreUserRepository implements UserRepository {
  private readonly db: Firestore;

  constructor() {
    this.db = getFirestoreClient();
  }

  async findByEmail(email: string): Promise<User | null> {
    const snapshot = await this.db
      .collection(COLLECTION)
      .where("email", "==", email)
      .limit(1)
      .get();

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    return UserMapper.toDomain(doc.id, doc.data());
  }

  async create(data: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User> {
    const now = new Date();
    const docData = UserMapper.toPersistence({ ...data, createdAt: now, updatedAt: now });

    const docRef = await this.db.collection(COLLECTION).add(docData);

    return {
      id: docRef.id,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
  }
}
