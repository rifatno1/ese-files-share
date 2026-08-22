import { verify } from 'argon2'

const schema = z.union([
	z.strictObject({
		batch: z.string().min(4).max(6),
		password: z.string().min(8).max(16),
		stay: z.boolean()
	}),
	z.strictObject({
		username: z
			.string()
			.min(4)
			.max(16)
			.refine(val => val.startsWith('Admin_')),
		password: z.string().min(8).max(32),
		stay: z.boolean()
	})
])

export default defineEventHandler(async event => {
	const { req, res } = modifyH3(event)

	try {
		deleteAuthCookies(event)

		const { data: body, error: validationError } = schema.safeParse(
			await req.parseBody()
		)
		if (validationError) {
			return res.setStatus(400).send({
				status: 'validation_error',
				error: validationError.issues
			})
		}

		if ('username' in body) {
			return await handleAdminLogin(event, res, body)
		} else {
			return handleBatchLogin(event, res, body)
		}
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})

async function handleAdminLogin(
	event: import('h3').H3Event,
	res: ReturnType<typeof modifyH3>['res'],
	body: Extract<import('zod').infer<typeof schema>, { username: string }>
) {
	const gotAdmin = await mongo.dbs.admins.findOne(
		{ username: body.username },
		{ projection: { _id: 1, password: 1, accessKey: 1 } }
	)
	if (!gotAdmin || !(await verify(gotAdmin.password, body.password))) {
		return res.send({
			status: 'unauthorized',
			error: 'Invalid username or password'
		})
	}

	await setAuthCookies(event, {
		_id: gotAdmin._id,
		accessKey: gotAdmin.accessKey,
		stay: body.stay,
		username: body.username,
		type: 'admin',
		access: 'admin'
	})
	return res.send({ status: 'success' })
}

async function handleBatchLogin(
	event: import('h3').H3Event,
	res: ReturnType<typeof modifyH3>['res'],
	body: Extract<import('zod').infer<typeof schema>, { batch: string }>
) {
	const gotBatch = await mongo.dbs.batches.findOne(
		{ batch: body.batch },
		{ projection: { _id: 1, password: 1, accessKey: 1 } }
	)
	if (!gotBatch || !(await verify(gotBatch.password, body.password))) {
		return res.send({
			status: 'unauthorized',
			error: 'Invalid batch or password'
		})
	}

	await setAuthCookies(event, {
		_id: gotBatch._id,
		accessKey: gotBatch.accessKey,
		stay: body.stay,
		batch: body.batch,
		type: 'batch',
		access: 'user'
	})
	return res.send({ status: 'success' })
}
