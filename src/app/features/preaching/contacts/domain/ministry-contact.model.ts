export default class PreachingContact {
  id: string
  name: string
  gender?: string
  age?: string
  type: (typeof PreachingContact.TYPES)[keyof typeof PreachingContact.TYPES]
  priority: number
  address: string
  fullAdress?: {
    city?: string
    lat?: number
    long?: number
  }
  notes?: string
  phone?: string
  neighborhood: string
  createdAt?: string
  updatedAt?: string

  public static readonly TYPES = {
    BIBLE_STUDY: 'bible_study',
    RETURN_VISIT: 'return_visit',
    DO_NOT_VISIT: 'do_not_visit',
    FORWARDED: 'forwarded',
    NOT_INTERESTED: 'not_interested',
    MAGAZINE_ROUTE: 'magazine_route',
  } as const

  constructor(
    id: string,
    name: string,
    type: (typeof PreachingContact.TYPES)[keyof typeof PreachingContact.TYPES],
    address: string,
    neighborhood: string,
    priority: number = 0,
    gender?: string,
    age?: string,
    fullAdress?: { city?: string; lat?: number; long?: number },
    notes?: string,
    phone?: string,
    createdAt?: string,
    updatedAt?: string,
  ) {
    this.id = id
    this.name = name
    this.gender = gender
    this.age = age
    this.type = type
    this.priority = priority
    this.address = address
    this.fullAdress = fullAdress
    this.notes = notes
    this.phone = phone
    this.neighborhood = neighborhood
    this.createdAt = createdAt
    this.updatedAt = updatedAt
  }

  static fromObject(data: {
    id: string
    name: string
    type: (typeof PreachingContact.TYPES)[keyof typeof PreachingContact.TYPES]
    address: string
    neighborhood: string
    priority?: number
    gender?: string
    age?: string
    fullAdress?: { city?: string; lat?: number; long?: number }
    notes?: string
    phone?: string
    createdAt?: string
    updatedAt?: string
  }) {
    return new PreachingContact(
      data.id,
      data.name,
      data.type,
      data.address,
      data.neighborhood,
      data.priority ?? 0,
      data.gender,
      data.age,
      data.fullAdress,
      data.notes,
      data.phone,
      data.createdAt,
      data.updatedAt,
    )
  }

  static initEmpty(): PreachingContact {
    return new PreachingContact(
      '',
      '',
      PreachingContact.TYPES.RETURN_VISIT,
      '',
      '',
      0,
      '',
      '',
      { city: '', lat: 0, long: 0 },
      '',
      '',
    )
  }

  public toFormData(): FormData {
    const formData = new FormData()

    formData.append('id', this.id)
    formData.append('name', this.name)
    formData.append('type', this.type)
    formData.append('priority', `${this.priority}`)
    formData.append('address', this.address)
    formData.append('neighborhood', this.neighborhood)

    if (this.gender) formData.append('gender', this.gender)
    if (this.age) formData.append('age', this.age)
    if (this.notes) formData.append('notes', this.notes)
    if (this.phone) formData.append('phone', this.phone)

    if (this.fullAdress) {
      formData.append('fullAdress', JSON.stringify(this.fullAdress))
    }

    if (this.createdAt) formData.append('createdAt', this.createdAt)
    if (this.updatedAt) formData.append('updatedAt', this.updatedAt)

    return formData
  }
}
