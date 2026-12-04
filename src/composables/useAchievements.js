import { getAll, getById, getByCategory } from '../data'
import categories from '../data/categories.json'

export { getAll, getById, getByCategory }
export const getCategories = () => [...categories]
