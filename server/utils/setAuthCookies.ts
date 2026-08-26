import { sign } from 'cookie-signature'

export default async function (
	event: import('h3').H3Event,
	opts: SetAuthCookiesOptionsType
) {
	const TokenS = await aesEncrypt(
		`${opts.type}||${opts.access}||${'batch' in opts ? opts.batch : opts.username}||${opts._id}||${opts.accessKey}||${Date.now()}`,
		process.env.COOKIE_PRIVATE_KEY!
	)
	const TokenP = Buffer.from(
		`${opts.type}||${opts.access}||${'batch' in opts ? opts.batch : opts.username}`
	)
	const options = getDefaultCookieOptions(opts.stay)

	setCookie(
		event,
		'TokenP',
		sign(TokenP.toString('base64'), process.env.COOKIE_SIGN_KEY!),
		options
	)
	setCookie(
		event,
		'TokenS',
		sign(TokenS, process.env.COOKIE_SIGN_KEY!),
		options
	)
	setCookie(
		event,
		'Stay',
		sign(opts.stay ? 'Yes' : 'No', process.env.COOKIE_SIGN_KEY!),
		options
	)
}
