export default class Visit {
  id: string
  contactId: string
  notes: string
  timestamp: string
  type: string
  status: (typeof Visit.STATUSES)[keyof typeof Visit.STATUSES]
  createdAt?: string
  updatedAt?: string

  public static readonly STATUSES = {
    STUDIED: 'studied',
    NOT_STUDIED: 'not_studied',
    FORWARDED: 'forwarded',
    NOT_AT_HOME: 'not_at_home',
    NO_TIME: 'no_time',
    NOT_INTERESTED: 'not_interested',
    DO_NOT_VISIT: 'do_not_visit',
    CONTACTED_WRITING: 'contacted_writing',
    CONTACTED_PHONE: 'contacted_phone',
  } as const // "as const" is crucial here to keep the literal string values

  constructor(
    id: string,
    contactId: string,
    notes: string,
    timestamp: string,
    type: string,
    status: (typeof Visit.STATUSES)[keyof typeof Visit.STATUSES],
    createdAt?: string,
    updatedAt?: string,
  ) {
    this.id = id
    this.contactId = contactId
    this.notes = notes
    this.timestamp = timestamp
    this.type = type
    this.status = status
    this.createdAt = createdAt
    this.updatedAt = updatedAt
  }

  static fromObject(data: {
    id: string
    contactId: string
    notes: string
    timestamp: string
    type: string
    status: (typeof Visit.STATUSES)[keyof typeof Visit.STATUSES]
    createdAt?: string
    updatedAt?: string
  }) {
    return new Visit(
      data.id,
      data.contactId,
      data.notes,
      data.timestamp,
      data.type,
      data.status,
      data.createdAt,
      data.updatedAt,
    )
  }

  static initEmpty(): Visit {
    return new Visit('', '', '', new Date().toISOString(), '', Visit.STATUSES.NOT_STUDIED, '', '')
  }

  public toFormData(): FormData {
    const formData = new FormData()

    formData.append('id', this.id)
    formData.append('contactId', this.contactId)
    formData.append('notes', this.notes)
    formData.append('timestamp', this.timestamp)
    formData.append('type', this.type)
    formData.append('status', this.status)

    if (this.createdAt) formData.append('createdAt', this.createdAt)
    if (this.updatedAt) formData.append('updatedAt', this.updatedAt)

    return formData
  }
}
