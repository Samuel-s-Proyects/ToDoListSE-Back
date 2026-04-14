import { Firestore, FieldValue } from "firebase-admin/firestore";
import { TaskRepository, TaskListParams, TaskListResult } from "../../domain/repositories/task.repository.js";
import { Task } from "../../domain/entities/task.entity.js";
import { getFirestoreClient } from "../../../../config/firestore.js";
import { TaskMapper } from "../mappers/task.mapper.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";

const COLLECTION = "tasks";

export class FirestoreTaskRepository implements TaskRepository {
  private readonly db: Firestore;

  constructor() {
    this.db = getFirestoreClient();
  }

  async list(params: TaskListParams): Promise<TaskListResult> {
    let query = this.db
      .collection(COLLECTION)
      .where("userId", "==", params.userId)
      .where("deletedAt", "==", null)
      .orderBy("createdAt", "desc");

    if (params.categoryId !== undefined) {
      query = query.where("categoryId", "==", params.categoryId);
    }

    if (params.completed !== undefined) {
      query = query.where("completed", "==", params.completed);
    }

    if (params.cursor) {
      const cursorDoc = await this.db.collection(COLLECTION).doc(params.cursor).get();
      if (cursorDoc.exists) {
        query = query.startAfter(cursorDoc);
      }
    }

    const fetchLimit = params.limit + 1;
    const snapshot = await query.limit(fetchLimit).get();

    const docs = snapshot.docs;
    const hasNextPage = docs.length > params.limit;
    const items = docs.slice(0, params.limit).map((doc) => TaskMapper.toDomain(doc.id, doc.data()));

    let filteredItems = items;
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      filteredItems = items.filter((t) => t.title.toLowerCase().includes(searchLower));
    }

    const lastDoc = docs.length > params.limit ? docs[params.limit - 1] : null;

    return {
      items: filteredItems,
      hasNextPage,
      nextCursor: hasNextPage && lastDoc ? lastDoc.id : null,
    };
  }

  async findById(id: string): Promise<Task | null> {
    const doc = await this.db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    const task = TaskMapper.toDomain(doc.id, doc.data()!);
    if (task.deletedAt) return null;
    return task;
  }

  async create(task: Omit<Task, "id" | "createdAt" | "updatedAt" | "deletedAt">): Promise<Task> {
    const now = new Date();
    const docData = TaskMapper.toPersistence({
      ...task,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });

    const docRef = await this.db.collection(COLLECTION).add(docData);

    return {
      id: docRef.id,
      ...task,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
  }

  async update(
    id: string,
    data: Partial<Omit<Task, "id" | "createdAt">>,
    expectedVersion: number,
  ): Promise<Task> {
    const docRef = this.db.collection(COLLECTION).doc(id);

    const result = await this.db.runTransaction(async (tx) => {
      const doc = await tx.get(docRef);
      if (!doc.exists) {
        throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, "Task not found");
      }

      const current = doc.data()!;
      if ((current.version as number) !== expectedVersion) {
        throw AppError.conflict("Task was modified by another request", [
          { currentVersion: current.version, expectedVersion },
        ]);
      }

      const now = new Date();
      const updateData: Record<string, unknown> = {
        ...data,
        version: FieldValue.increment(1),
        updatedAt: now,
      };

      tx.update(docRef, updateData);

      return TaskMapper.toDomain(id, {
        ...current,
        ...data,
        version: (current.version as number) + 1,
        updatedAt: now,
      });
    });

    return result;
  }

  async softDelete(id: string): Promise<void> {
    const docRef = this.db.collection(COLLECTION).doc(id);
    const doc = await docRef.get();
    if (!doc.exists) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, "Task not found");
    }
    await docRef.update({ deletedAt: new Date() });
  }
}
