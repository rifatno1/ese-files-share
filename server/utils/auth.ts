import { unsign } from 'cookie-signature'
import { type ObjectId } from 'mongodb'

type AuthReturnType =
	| {
			type: 'admin'
			access: 'admin'
			_id: ObjectId
			username: string
	  }
	| {
			type: 'batch'
			access: 'user' | 'admin'
			_id: ObjectId
			batch: string
	  }
	| null

function objectify(
	parsedTokenS: string[],
	stay: string
): SetAuthCookiesOptionsType & { createdAt: number } {
	if (parsedTokenS[0] === 'admin')
		return {
			type: 'admin',
			access: parsedTokenS[1]! as 'admin',
			username: parsedTokenS[2]!,
			_id: new mongo.ObjectId(parsedTokenS[3]!),
			accessKey: parsedTokenS[4]!,
			createdAt: Number(parsedTokenS[5]!),
			stay: stay === 'Yes'
		}
	else
		return {
			type: 'batch',
			access: parsedTokenS[1]! as 'user' | 'admin',
			batch: parsedTokenS[2]!,
			_id: new mongo.ObjectId(parsedTokenS[3]!),
			accessKey: parsedTokenS[4]!,
			createdAt: Number(parsedTokenS[5]!),
			stay: stay === 'Yes'
		}
}

export default async function (
	event: import('h3').H3Event
): Promise<AuthReturnType> {
	try {
		const {
			TokenS: unsignTokenS,
			TokenP: unsignTokenP,
			Stay: unsignStay
		} = parseCookies(event)
		if (!unsignTokenS || !unsignTokenP || !unsignStay) {
			deleteAuthCookies(event)
			return null
		}

		const TokenS = unsign(unsignTokenS, process.env.COOKIE_SIGN_KEY!)
		const TokenP = unsign(unsignTokenP, process.env.COOKIE_SIGN_KEY!)
		const Stay = unsign(unsignStay, process.env.COOKIE_SIGN_KEY!)
		if (!TokenS || !TokenP || !Stay) {
			deleteAuthCookies(event)
			return null
		}

		const parsedTokenS = (
			await aesDecrypt(TokenS, process.env.COOKIE_PRIVATE_KEY!)
		).split('||')
		const parsedTokenP = (
			await aesDecrypt(TokenP, process.env.VITE_COOKIE_PUBLIC_KEY!)
		).split('||')
		if (
			parsedTokenS[0] !== parsedTokenP[0] ||
			parsedTokenS[1] !== parsedTokenP[1] ||
			parsedTokenS[2] !== parsedTokenP[2]
		) {
			deleteAuthCookies(event)
			return null
		}

		const obj = objectify(parsedTokenS, Stay)

		if (obj.createdAt + GP.MAX_TOKEN_AGE * 1000 >= Date.now()) {
			if (obj.type === 'admin') {
				return {
					type: obj.type,
					access: obj.access,
					_id: obj._id,
					username: obj.username
				}
			} else {
				return {
					type: obj.type,
					access: obj.access,
					_id: obj._id,
					batch: obj.batch
				}
			}
		}

		if (obj.type === 'admin') {
			const gotAdmin = await mongo.dbs.admins.findOne(
				{
					_id: obj._id,
					accessKey: obj.accessKey,
					username: obj.username
				},
				{ projection: { _id: 1 } }
			)
			if (!gotAdmin) {
				deleteAuthCookies(event)
				return null
			}
			await setAuthCookies(event, {
				_id: obj._id,
				accessKey: obj.accessKey,
				stay: obj.stay,
				type: obj.type,
				access: obj.access,
				username: obj.username
			})
			return {
				type: obj.type,
				access: obj.access,
				_id: obj._id,
				username: obj.username
			}
		}

		if (obj.type === 'batch') {
			const gotBatch = await mongo.dbs.batches.findOne(
				{
					_id: obj._id,
					accessKey: obj.accessKey,
					batch: obj.batch
				},
				{ projection: { _id: 1 } }
			)
			if (!gotBatch) {
				deleteAuthCookies(event)
				return null
			}
			await setAuthCookies(event, {
				_id: obj._id,
				accessKey: obj.accessKey,
				stay: obj.stay,
				type: obj.type,
				access: obj.access,
				batch: obj.batch
			})
			return {
				type: obj.type,
				access: obj.access,
				_id: obj._id,
				batch: obj.batch
			}
		}

		deleteAuthCookies(event)
		return null
	} catch {
		deleteAuthCookies(event)
		return null
	}
}
