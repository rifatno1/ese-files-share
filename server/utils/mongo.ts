import { Document, MongoClient, ObjectId } from 'mongodb'

class dbs {
	static get files() {
		return mongo
			.client!.db(GP.DB_AND_BUCKET_NAME)
			.collection<MongoFilesType>('files')
	}
	static get batches() {
		return mongo
			.client!.db(GP.DB_AND_BUCKET_NAME)
			.collection<MongoBatchesType>('batches')
	}
	static get admins() {
		return mongo
			.client!.db(GP.DB_AND_BUCKET_NAME)
			.collection<MongoAdminsType>('admins')
	}
	static get createdLinks() {
		return mongo
			.client!.db(GP.DB_AND_BUCKET_NAME)
			.collection<MongoCreatedLinksType>('created_links')
	}
	static get recycleBin() {
		return mongo
			.client!.db(GP.DB_AND_BUCKET_NAME)
			.collection<MongoRecycleBinType>('recycle_bin')
	}
	static others<T extends Document>() {
		return mongo.client!.db(GP.DB_AND_BUCKET_NAME).collection<T>('others')
	}
}

class mongo {
	static client: null | MongoClient = null
	static ObjectId = ObjectId
	static dbs = dbs
	static async init() {
		try {
			this.client = await new MongoClient(process.env.MONGO_URL!).connect()
			console.info('Connected to MongoDB')
		} catch (e) {
			this.client = null
			console.error(e)
		}
	}
}

export default mongo
