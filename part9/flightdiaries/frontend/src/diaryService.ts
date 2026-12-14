import axios, { isAxiosError } from 'axios'
import type { DiaryEntry, NewDiaryEntry } from '../../backend/src/types'

const baseUrl = 'http://localhost:3000/api/diaries'

const getAll = () => {
    return axios.get<DiaryEntry[]>(baseUrl).then(response => response.data)
}

const create = async (object: NewDiaryEntry) => {
  try {
    const response = await axios.post<NewDiaryEntry>(baseUrl, object)
    return response.data
  } catch (error) {
    throw error
  }
}

export default { getAll, create }