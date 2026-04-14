import { Firestore } from "firebase-admin/firestore";
import { CategoryRepository } from "../../domain/repositories/category.repository.js";
import { Category } from "../../domain/entities/category.entity.js";
import { getFirestoreClient } from "../../../../config/firestore.js";
import { CategoryMapper } from "../mappers/category.mapper.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";

const COLLECTION = "categories";

export class FirestoreCategoryRepository implements CategoryRepository {
  private readonly db: Firestore;

  constructor() {
    this.db = getFirestoreClient();
  }

  async findAllByUser(userId: string): Promise<Category[]> {
    const snapshot = await this.db
      .collection(COLLECTION)
      .where("userId", "==", userId)
      .orderBy("name", "asc")
      .get();

    return snapshot.docs.map((doc) => CategoryMapper.toDomain(doc.id, doc.data()));
  }

  async findById(id: string): Promise<Category | null> {
    const doc = await this.db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    return CategoryMapper.toDomain(doc.id, doc.data()!);
  }

  async create(category: Omit<Category, "id" | "createdAt" | "updatedAt">): Promise<Category> {
    const now = new Date();
    const docData = CategoryMapper.toPersistence({
      ...category,
      createdAt: now,
      updatedAt: now,
    });

    const docRef = await this.db.collection(COLLECTION).add(docData);

    return {
      id: docRef.id,
      ...category,
      createdAt: now,
      updatedAt: now,
    };
  }

  async update(id: string, data: Partial<Pick<Category, "name" | "color">>): Promise<Category> {
    const docRef = this.db.collection(COLLECTION).doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      throw AppError.notFound(ErrorCode.CATEGORY_NOT_FOUND, "Category not found");
    }

    const now = new Date();
    await docRef.update({ ...data, updatedAt: now });

    const updated = await docRef.get();
    return CategoryMapper.toDomain(id, updated.data()!);
  }

  async delete(id: string): Promise<void> {
    const docRef = this.db.collection(COLLECTION).doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      throw AppError.notFound(ErrorCode.CATEGORY_NOT_FOUND, "Category not found");
    }

    await docRef.delete();
  }
}
