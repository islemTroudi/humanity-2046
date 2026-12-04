import achievements from './achievements.json'

export const categories = [
  { id: 'sciences-technologies', label: 'Sciences et technologies' },
  { id: 'medecine-sante', label: 'Médecine et santé' },
  { id: 'environnement', label: 'Environnement et développement durable' },
  { id: 'exploration-spatiale', label: 'Exploration spatiale' },
  { id: 'societe-culture-education', label: 'Société, culture et éducation' },
]

export const getAll = () => [...achievements].sort((a, b) => a.year - b.year)
export const getById = (id) => achievements.find((a) => a.id === String(id))
export const getByCategory = (cat) => getAll().filter((a) => a.category === cat)