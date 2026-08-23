export default () => {
	const TokenS = useCookie('TokenS')
	const TokenP = useCookie('TokenP')
	const Stay = useCookie('Stay')

	if (TokenS.value) TokenS.value = null
	if (TokenP.value) TokenP.value = null
	if (Stay.value) Stay.value = null
}
