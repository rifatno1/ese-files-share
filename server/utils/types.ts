import { ObjectId } from 'mongodb'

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
	creationTS: number
	modificationTS: number
}

export type MongoRecycleBinType = MongoFilesType & {
	deletionTS: number
}

export type MongoCreatedLinksType = Omit<MongoFilesType, 'uploadTS'> & {
	expiryTS: number
}
