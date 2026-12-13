export type TCreateData<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>

export type TUpdateData<T> = Omit<T, 'updatedAt'> & { id: string }
