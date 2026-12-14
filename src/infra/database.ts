import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  type QueryConstraint,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch
} from 'firebase/firestore'

import type { TCreateData, TUpdateData } from '@/types/generics'
import { chunk } from '@/utils/array'

import { firestore } from './firebase-config'

// The models build their queries with these, since only this file imports the Firestore SDK
export { limit, orderBy, where } from 'firebase/firestore'

// Firestore rejects a batch with more than 500 writes
const BATCH_CHUNK_SIZE = 500

const findUniqueById = async <T>({
  id,
  path
}: {
  id: string
  path: string
}): Promise<T | null> => {
  const snapshot = await getDoc(doc(firestore, path, id))
  return snapshot.exists() ? ({ ...snapshot.data(), id } as T) : null
}

const findMany = async <T>({
  path,
  queryConstraints = []
}: {
  path: string
  queryConstraints?: QueryConstraint[]
}): Promise<T[]> => {
  const { docs } = await getDocs(
    query(collection(firestore, path), ...queryConstraints)
  )
  return docs.map((snapshot) => ({ ...snapshot.data(), id: snapshot.id }) as T)
}

const create = async <T>({
  data,
  path
}: {
  data: TCreateData<T>
  path: string
}): Promise<T> => {
  const reference = doc(collection(firestore, path))
  const now = Timestamp.now()
  await setDoc(reference, {
    ...data,
    id: reference.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  })
  return { ...data, id: reference.id, createdAt: now, updatedAt: now } as T
}

const createMany = async <T>({
  data,
  path
}: {
  data: TCreateData<T>[]
  path: string
}): Promise<T[]> => {
  const now = Timestamp.now()
  const items = data.map((item) => ({
    ...item,
    id: doc(collection(firestore, path)).id
  }))
  for (const itemsChunk of chunk(items, BATCH_CHUNK_SIZE)) {
    const batch = writeBatch(firestore)
    for (const item of itemsChunk) {
      batch.set(doc(firestore, path, item.id), {
        ...item,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
    }
    await batch.commit()
  }
  return items.map((item) => ({
    ...item,
    createdAt: now,
    updatedAt: now
  })) as T[]
}

const update = async <T>({
  data,
  path
}: {
  data: TUpdateData<T>
  path: string
}): Promise<T> => {
  const now = Timestamp.now()
  await updateDoc(doc(firestore, path, data.id), {
    ...data,
    updatedAt: serverTimestamp()
  })
  return { ...data, updatedAt: now } as T
}

const updateMany = async <T>({
  data,
  path
}: {
  data: TUpdateData<T>[]
  path: string
}): Promise<T[]> => {
  const now = Timestamp.now()
  for (const dataChunk of chunk(data, BATCH_CHUNK_SIZE)) {
    const batch = writeBatch(firestore)
    for (const item of dataChunk) {
      batch.update(doc(firestore, path, item.id), {
        ...item,
        updatedAt: serverTimestamp()
      })
    }
    await batch.commit()
  }
  return data.map((item) => ({ ...item, updatedAt: now })) as T[]
}

const deleteUniqueById = async ({
  id,
  path
}: {
  id: string
  path: string
}): Promise<string> => {
  await deleteDoc(doc(firestore, path, id))
  return id
}

const deleteMany = async ({
  ids,
  path
}: {
  ids: string[]
  path: string
}): Promise<string[]> => {
  for (const idsChunk of chunk(ids, BATCH_CHUNK_SIZE)) {
    const batch = writeBatch(firestore)
    for (const id of idsChunk) {
      batch.delete(doc(firestore, path, id))
    }
    await batch.commit()
  }
  return ids
}

export const database = {
  findUniqueById,
  findMany,
  create,
  createMany,
  update,
  updateMany,
  deleteUniqueById,
  deleteMany
}
