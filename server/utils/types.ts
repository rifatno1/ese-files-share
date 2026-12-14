import { ObjectId } from 'mongodb'

export type SetAuthCookiesOptionsType =
	| {
			_id: ObjectId
			accessKey: string
			stay: boolean
			type: 'batch'
			access: 'user' | 'admin'
			batch: string
	  }
	| {
			_id: ObjectId
			accessKey: string
			stay: boolean
			type: 'admin'
			access: 'admin'
			username: string
	  }

export type MongoFilesType = {
	_id: ObjectId
	batch: string
	key: string
	originalName: string
	mimeType: string
	size: number
	uploadTS: number
}

export type MongoBatchesType = {
	_id: ObjectId
	batch: string
	password: string
	accessKey: string
	creationTS: number
	modificationTS: number
}

export type MongoAdminsType = {
	_id: ObjectId
	username: string
	password: string
	accessKey: string
	creationTS: number
	modificationTS: number
}

export type MongoRecycleBinType = MongoFilesType & {
	binKey: string
	deletionTS: number
	expiryTS: number
	errored?: true
}

export type MongoCreatedLinksType = Omit<MongoFilesType, 'uploadTS'> & {
	creationTS: number
	expiryTS: number
}

export type MongoOthersType_AutomaticTasks = {
	_id: 'automatic-tasks'
	lastRunTS: number | null
}
