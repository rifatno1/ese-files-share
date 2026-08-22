import { hash } from 'argon2'
import { randomBytes } from 'node:crypto'

const schema = z.strictObject({
	username: z
		.string()
		.min(4)
		.max(16)
		.refine(val => val.startsWith('Admin_')),
	password: z.string().min(8).max(32)
})

export default defineEventHandler(async event => {
	const { req, res } = modifyH3(event)

	try {
		const authData = await auth(event)
		if (!authData) return res.sendStatus(401)
		if (authData.type !== 'admin') return res.sendStatus(403)

		const { data: body, error: validationError } = schema.safeParse(
			await req.parseBody()
		)
		if (validationError) {
			return res.setStatus(400).send({
				status: 'validation_error',
				error: validationError.issues
			})
		}

		const exists = await mongo.dbs.admins.findOne(
			{ username: body.username },
			{ projection: { _id: 1 } }
		)
		if (exists) {
			return res.send({ status: 'admin_exists' })
		}

		await mongo.dbs.admins.insertOne({
			_id: new mongo.ObjectId(),
			username: body.username,
			password: await hash(body.password),
			accessKey: randomBytes(16).toString('hex'),
			creationTS: Date.now(),
			modificationTS: Date.now()
		})

		return res.send({ status: 'success' })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
