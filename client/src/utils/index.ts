/** @format */
export function getUuId(): bigint {
  // 生成一个64位以内的ID，适合MySQL BIGINT
  // 使用时间戳 + 随机数确保唯一性
  const timestamp = Date.now() // 13位数字
  const random = Math.floor(Math.random() * 1000000) // 6位随机数
  return BigInt(timestamp) * 1000000n + BigInt(random)
}
