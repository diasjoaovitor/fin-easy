import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where
} from 'firebase/firestore'

import { firestore } from '@/config'
import type { IYearService } from '@/interfaces'
import type { TYearModel } from '@/models'
import type { TCreateData } from '@/types'
import { getTimestamp } from '@/utils'

export class YearService implements IYearService<TYearModel> {
  private collectionName = 'years'

  find = async (userRef: string): Promise<TYearModel> => {
    const q = query(
      collection(firestore, this.collectionName),
      where('userRef', '==', userRef)
    )
    const { docs } = await getDocs(q)
    const data = docs.map((snapshot) => ({
      id: snapshot.id,
      ...snapshot.data()
    }))
    return data[0] as TYearModel
  }

  create = async (data: TCreateData<TYearModel>): Promise<void> => {
    const collectionRef = collection(firestore, this.collectionName)
    const timestamp = getTimestamp()
    const year: Omit<TYearModel, 'id'> = {
      ...data,
      createdAt: timestamp,
      updatedAt: timestamp
    }
    await addDoc(collectionRef, year)
  }

  update = async (data: TYearModel): Promise<void> => {
    const documentRef = doc(firestore, this.collectionName, data.id)
    const timestamp = getTimestamp()
    const year: TYearModel = {
      ...data,
      updatedAt: timestamp
    }
    await updateDoc(documentRef, year)
  }
}
