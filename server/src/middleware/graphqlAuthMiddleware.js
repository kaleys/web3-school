/** @format */

const { GraphQLError } = require('graphql')
const { verifySignature } = require('./signatureVerification')

// 需要签名验证的mutations
const PROTECTED_MUTATIONS = [
  'createCourse',
  'updateCourse', 
  'deleteCourse',
  'purchaseCourse'
]

const graphqlAuthMiddleware = {
  requestDidStart() {
    return {
      willSendResponse(requestContext) {
        // 在这里可以添加响应处理逻辑
      },
      
      didResolveOperation(requestContext) {
        const { request, operationName } = requestContext
        const { query, variables } = request
        
        // 检查是否是需要保护的mutation
        if (query && query.includes('mutation')) {
          // 解析operation来获取具体的mutation名称
          const operation = requestContext.document?.definitions?.[0]
          if (operation && operation.selectionSet) {
            const selections = operation.selectionSet.selections
            for (const selection of selections) {
              if (selection.name && PROTECTED_MUTATIONS.includes(selection.name.value)) {
                // 这是一个受保护的mutation，需要验证签名
                const mutationName = selection.name.value
                console.log(`🔒 检测到受保护的mutation: ${mutationName}`)
                
                // 验证参数是否完整
                const input = variables?.input
                const security = variables?.security
                
                if (!input) {
                  throw new GraphQLError('缺少业务参数', {
                    extensions: {
                      code: 'BAD_USER_INPUT',
                      http: { status: 400 }
                    }
                  })
                }
                
                if (!security) {
                  throw new GraphQLError('缺少安全验证参数', {
                    extensions: {
                      code: 'UNAUTHENTICATED',
                      http: { status: 401 }
                    }
                  })
                }
                
                if (!security.timestamp || !security.nonce || !security.signature) {
                  throw new GraphQLError('请求缺少必要的验证信息', {
                    extensions: {
                      code: 'UNAUTHENTICATED',
                      http: { status: 401 }
                    }
                  })
                }
                
                // 执行签名验证
                console.log(`🔐 验证mutation ${mutationName} 的签名...`)
                const verification = verifySignature(input, security)
                
                if (!verification.valid) {
                  throw new GraphQLError(verification.error, {
                    extensions: {
                      code: 'UNAUTHENTICATED',
                      http: { status: 401 }
                    }
                  })
                }
                
                console.log(`✅ Mutation ${mutationName} 签名验证通过`)
                
                // 将验证结果添加到context中，供resolver使用
                requestContext.contextValue = {
                  ...requestContext.contextValue,
                  signatureVerified: true,
                  verifiedAddress: verification.recoveredAddress
                }
              }
            }
          }
        }
      }
    }
  }
}

module.exports = graphqlAuthMiddleware