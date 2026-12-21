import { BigNumber } from 'bignumber.js'

import { Version } from './type'
import RebalanceHelper from './helpersBase'

import { PoolToken, Token } from '@/types/app'
import { isSameSymbol, uppercase } from '@/utils/functions'

/**
 * v4 = v1 + hệ thống point:
 * - price1Point = price đầu kỳ / 1000, changeByPoint = biến động giá quy ra point
 * - pointBeforeCheck / pointAfterCheck cộng dồn theo từng nến
 * - swap xong: token output về 1000, token khác đang < 1000 kéo lên 1000
 * - perETHOriginal được reset khi có >= 2 token vượt resetPoint
 *
 * Khớp với checkToSwap của bot (trading-v5): mọi giá quy theo token gốc = inputStart, KHÔNG cố định ETH.
 * Các field perETH / ETHLastSwap / perETHOriginal / ETHOriginalAmount giữ tên cũ (dùng chung v1 + UI)
 * nhưng ở v4/v5 mang nghĩa "theo token gốc".
 */
class RebalanceV4 extends RebalanceHelper {
  readonly version: Version = 'v4'

  // ================== Token gốc ==================

  //ưu tiên đúng symbol, không có mới lấy token cùng họ (ETH/WETH, BTC/WBTC...)
  protected findToken(arrToken: PoolToken['arrToken'] = [], symbol: string) {
    return arrToken.find((e) => uppercase(e.symbol) === uppercase(symbol)) || arrToken.find((e) => isSameSymbol(e.symbol, symbol))
  }

  protected getTokenBase(poolToken: PoolToken): Token {
    const tokenBase = this.findToken(poolToken.arrToken, this.config.inputStart)

    if (!tokenBase) throw new Error(`Token gốc (inputStart) "${this.config.inputStart}" không có trong data`)

    return tokenBase
  }

  // ================== Init data ==================

  protected initFirstItem(poolToken: PoolToken) {
    const tokenBase = this.getTokenBase(poolToken)
    const symbolBase = uppercase(tokenBase.symbol)

    //lấy symbol thật trong data (inputStart có thể là ETH còn data là WETH)
    this.state.outputSwap = symbolBase
    this.state.outputSwapTemp = symbolBase
    //vốn ban đầu đã tính bằng token gốc => không cần quy đổi
    this.state.ETHOriginalAmount = String(this.config.amountStart)

    poolToken.arrToken!.forEach((token) => {
      const symbol = uppercase(token.symbol)

      token.perETH = symbol === symbolBase ? '1' : BigNumber(token.price!).dividedBy(tokenBase.price!).toFixed()
      token.perETHChangePercentage = '0'

      this.state.ETHLastSwap[symbol] = token.perETH
      this.state.ETHLastSwapTemp[symbol] = token.perETH
      this.state.perETHOriginal[symbol] = token.perETH

      this.initFirstToken(token)
    })
  }

  protected initItem(poolToken: PoolToken, poolTokenPre: PoolToken) {
    const tokenBase = this.getTokenBase(poolToken)
    const symbolBase = uppercase(tokenBase.symbol)

    poolToken.arrToken!.forEach((token, index) => {
      const tokenPre = poolTokenPre.arrToken![index]

      if (uppercase(token.symbol) === symbolBase) {
        //token gốc: perETH luôn = 1 => % thay đổi lấy theo giá USD của chính nó
        token.perETH = '1'
        token.perETHChangePercentage = BigNumber(token.price!).minus(tokenPre.price!).dividedBy(tokenPre.price!).toFixed()
      } else {
        token.perETH = BigNumber(token.price!).dividedBy(tokenBase.price!).toFixed()
        token.perETHChangePercentage = BigNumber(token.perETH).minus(tokenPre.perETH!).dividedBy(tokenPre.perETH!).toFixed()
      }

      this.initToken(token, tokenPre)
    })
  }

  protected initFirstToken(token: Token) {
    token.changeByPoint = '0'
    token.pointAfterCheck = '1000'
    token.pointBeforeCheck = '1000'

    this.state.price1Point[uppercase(token.symbol)] = BigNumber(token.price!).dividedBy(1000).toFixed()
  }

  protected initToken(token: Token, tokenPre: Token) {
    const price1Point = this.state.price1Point[uppercase(token.symbol)]

    // ・ETHChangeByPoint: bằng (ETHPrice giờ đó / ETHPrice1Point) -  (ETHPrice giờ trước đó / ETHPrice1Point)
    token.changeByPoint = BigNumber(BigNumber(token!.price!).dividedBy(price1Point))
      .minus(BigNumber(tokenPre!.price!).dividedBy(price1Point))
      .toFixed()
  }

  // ================== Swap ==================

  protected checkToSwap(index: number) {
    const poolToken = this.arrData[index]
    const poolTokenPre = this.arrData[index - 1]
    const tokenOutput = this.getTokenMinChangePercentage(poolToken)
    const tokenBase = this.getTokenBase(poolToken)
    const tokenInput = this.findToken(poolToken.arrToken, this.state.outputSwap)!
    const symbolOutput = uppercase(tokenOutput.symbol)
    const limitChangePercentage = BigNumber(this.config.volatilityPercentage).dividedBy(100).multipliedBy(-1)

    //update pointBeforeCheck, pointAfterCheck before swap
    this.beforeCheckSwap(poolToken, poolTokenPre)

    if (this.state.outputSwapTemp !== symbolOutput && BigNumber(tokenOutput.perETHChangePercentage!).lt(limitChangePercentage)) {
      this.state.outputSwapTemp = symbolOutput
      this.state.ETHLastSwapTemp[symbolOutput] = tokenOutput.perETH!

      if (this.state.outputSwap !== symbolOutput) {
        //(SwapInputTokenAmount * SwapInputTokenPrice) / BasePrice
        const amountOutCheck = BigNumber(this.state.amountInput).multipliedBy(tokenInput.price!).dividedBy(tokenBase.price!).toFixed()

        //output là token gốc thì perETH = 1 => điều kiện 1 và 3 luôn đúng, chỉ còn điều kiện 2 quyết định
        const isGteLastSwap = BigNumber(tokenOutput.perETH!).gte(this.state.ETHLastSwap[symbolOutput])
        const isGteOriginalAmount = BigNumber(amountOutCheck).gte(this.state.ETHOriginalAmount)
        const isGtePerOriginal = BigNumber(tokenOutput.perETH!).gte(this.state.perETHOriginal[symbolOutput])

        this.log(`=================== Item ${index + 1} ==================`)
        this.log({ tokenOutput, tokenInput, amountOutCheck, isGteLastSwap, isGteOriginalAmount, isGtePerOriginal })

        if (isGteLastSwap && isGteOriginalAmount && isGtePerOriginal) {
          //(SwapInputTokenAmount * (1 - AFFILIATE_FEE_PERENT) * SwapInputTokenPrice) / SwapOutputTokenPrice
          const amountAfterSwap = BigNumber(this.state.amountInput)
            .multipliedBy(BigNumber(1).minus(BigNumber(this.config.affiliate).dividedBy(100)))
            .multipliedBy(tokenInput.price!)
            .dividedBy(tokenOutput.price!)
            .toFixed()

          this.onSwap(poolToken, tokenOutput, amountAfterSwap)
        }

        this.state.ETHLastSwap[symbolOutput] = this.state.ETHLastSwapTemp[symbolOutput]
      }
    }

    //reset perETHOriginal theo point
    this.afterCheckSwap(poolToken, poolTokenPre, tokenInput)
  }

  protected beforeCheckSwap(poolToken: PoolToken, poolTokenPre: PoolToken) {
    poolToken.arrToken = this.updatePointBeforeCheck(poolToken.arrToken, poolTokenPre.arrToken)
    poolToken.arrToken = this.updatePointAfterCheckBeforeSwap(poolToken.arrToken, poolTokenPre.arrToken)
  }

  protected onSwapExtra(poolToken: PoolToken, tokenOutput: Token) {
    poolToken.arrToken = this.updatePointAfterCheckInSwap(poolToken.arrToken, tokenOutput)
  }

  protected afterCheckSwap(poolToken: PoolToken, poolTokenPre: PoolToken, tokenInput: Token) {
    this.state.perETHOriginal = this.updatePerETHOriginal(poolToken.arrToken, poolTokenPre.arrToken, tokenInput)
  }

  // ================== Point ==================

  protected updatePointBeforeCheck(arrToken: PoolToken['arrToken'] = [], arrTokenPre: PoolToken['arrToken'] = []) {
    arrToken.forEach((token, index) => {
      const tokenPre = arrTokenPre[index]

      token.pointBeforeCheck = BigNumber(tokenPre.pointAfterCheck!).plus(token.changeByPoint!).toFixed()
      arrToken[index] = token
    })

    return arrToken
  }

  protected updatePointAfterCheckBeforeSwap(arrToken: PoolToken['arrToken'] = [], arrTokenPre: PoolToken['arrToken'] = []) {
    arrToken.forEach((token, index) => {
      const tokenPre = arrTokenPre[index]

      token.pointAfterCheck = BigNumber(tokenPre.pointAfterCheck!).plus(token.changeByPoint!).toFixed()
      arrToken[index] = token
    })

    return arrToken
  }

  protected updatePointAfterCheckInSwap(arrToken: PoolToken['arrToken'] = [], tokenOutput: Token) {
    const symbolOutput = uppercase(tokenOutput.symbol)

    arrToken.forEach((token, index) => {
      if (symbolOutput === uppercase(token.symbol)) {
        token.pointAfterCheck = '1000'
      }
      arrToken[index] = token
    })

    arrToken.forEach((token, index) => {
      if (symbolOutput !== uppercase(token.symbol)) {
        if (BigNumber(token.pointAfterCheck!).isLessThan(1000)) {
          token.pointAfterCheck = '1000'
        }
      }
      arrToken[index] = token
    })

    return arrToken
  }

  protected updatePerETHOriginal(arrToken: PoolToken['arrToken'] = [], arrTokenPre: PoolToken['arrToken'] = [], tokenInput: Token) {
    const perETHOriginal = this.state.perETHOriginal
    const resetPoint = BigNumber(1000).plus(BigNumber(1000).multipliedBy(this.config.volatilityPercentage).dividedBy(100).multipliedBy(10)).toFixed() //2000 + 30% = 2600

    const symbolInput = uppercase(tokenInput?.symbol)

    let currentAmountMoreThanRest = 0
    let preAmountMoreThanRest = 0

    arrTokenPre.forEach((token) => {
      if (BigNumber(token.pointAfterCheck!).isGreaterThan(resetPoint)) {
        preAmountMoreThanRest++
      }
    })

    arrToken.forEach((token) => {
      if (BigNumber(token.pointAfterCheck!).isGreaterThan(resetPoint)) {
        currentAmountMoreThanRest++
      }
    })

    //reset mốc cho mọi token, trừ token đang nắm giữ (trước khi swap)
    if (currentAmountMoreThanRest >= 2 && preAmountMoreThanRest <= 1) {
      arrToken.forEach((token) => {
        const symbol = uppercase(token.symbol)

        if (symbolInput !== symbol) {
          perETHOriginal[symbol] = token.perETH!
        }
      })
    }

    return perETHOriginal
  }
}

export default RebalanceV4
