import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore'

import { firestore } from '@/config'
import type { IFinanceService } from '@/interfaces'
import type { TFinanceModel } from '@/models'
import type { TCreateData, TUpdateData } from '@/types'
import { getTimestamp } from '@/utils'

export class FinanceService implements IFinanceService<TFinanceModel> {
  private collectionName = 'finances'

  findByPeriod = async (
    period: string,
    userRef: string
  ): Promise<TFinanceModel[]> => {
    const q = query(
      collection(firestore, this.collectionName),
      where('userRef', '==', userRef),
      where('date', '>=', `${period}-01`),
      where('date', '<=', `${period}-31`),
      orderBy('date', 'desc')
    )
    const { docs } = await getDocs(q)
    const data = docs.map((snapshot) => ({
      id: snapshot.id,
      ...snapshot.data()
    }))
    return data as TFinanceModel[]
  }

  findRecurring = async (financeRef: string): Promise<TFinanceModel[]> => {
    const q = query(
      collection(firestore, this.collectionName),
      where('financeRef', '==', financeRef)
    )
    const { docs } = await getDocs(q)
    const data = docs.map((snapshot) => ({
      id: snapshot.id,
      ...snapshot.data()
    }))
    return data as TFinanceModel[]
  }

  create = async (data: TCreateData<TFinanceModel>): Promise<void> => {
    const collectionRef = collection(firestore, this.collectionName)
    const timestamp = getTimestamp()
    const finance: Omit<TFinanceModel, 'id'> = {
      ...data,
      createdAt: timestamp,
      updatedAt: timestamp
    }
    await addDoc(collectionRef, finance)
  }

  createRecurring = async (
    data: TCreateData<TFinanceModel>[]
  ): Promise<void> => {
    const batch = writeBatch(firestore)
    const timestamp = getTimestamp()
    for (const item of data) {
      const documentRef = doc(
        firestore,
        this.collectionName,
        crypto.randomUUID()
      )
      const finance: Omit<TFinanceModel, 'id'> = {
        ...item,
        createdAt: timestamp,
        updatedAt: timestamp
      }
      batch.set(documentRef, finance)
    }
    await batch.commit()
  }

  update = async (data: TUpdateData<TFinanceModel>): Promise<void> => {
    const documentRef = doc(firestore, this.collectionName, data.id)
    const timestamp = getTimestamp()
    const finance: TFinanceModel = {
      ...data,
      updatedAt: timestamp
    }
    await updateDoc(documentRef, finance)
  }

  updateRecurring = async (
    data: TUpdateData<TFinanceModel>[]
  ): Promise<void> => {
    const batch = writeBatch(firestore)
    const timestamp = getTimestamp()
    for (const item of data) {
      const documentRef = doc(firestore, this.collectionName, item.id)
      const finance: TFinanceModel = {
        ...item,
        updatedAt: timestamp
      }
      batch.update(documentRef, finance)
    }
    await batch.commit()
  }

  delete = async (id: string): Promise<void> => {
    const documentRef = doc(firestore, this.collectionName, id)
    await deleteDoc(documentRef)
  }

  deleteRecurring = async (ids: string[]): Promise<void> => {
    const batch = writeBatch(firestore)
    for (const id of ids) {
      const documentRef = doc(firestore, this.collectionName, id)
      batch.delete(documentRef)
    }
    await batch.commit()
  }
}
