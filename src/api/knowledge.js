import api from './chat'

/**
 * 知识库 API（对齐 native-web src/api/knowledge.js）
 */

/**
 * 上传文档（知识库）
 * @param {File} file 文件对象
 * @param {string} [kbId] 目标知识库业务键（V2.14.0：缺省落默认库）
 * @returns {Promise} R<KnowledgeDocument>
 */
export function uploadDocument(file, kbId) {
  const formData = new FormData()
  formData.append('file', file)
  if (kbId) {
    formData.append('kbId', kbId)
  }
  return api.post('/knowledge/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    timeout: 120000 // 文档上传可能较慢
  })
}

/**
 * 获取文档列表
 * @param {string} [kbId] 按库过滤（V2.14.0：缺省 = 全库管理视图）
 * @returns {Promise<R<KnowledgeDocument[]>>}
 */
export function getDocuments(kbId) {
  return api.get('/knowledge/documents', {
    params: kbId ? { kbId } : {}
  })
}

/**
 * 获取文档详情
 * @param {number} id 文档ID
 * @returns {Promise<R<KnowledgeDocument>>}
 */
export function getDocument(id) {
  return api.get(`/knowledge/document/${id}`)
}

/**
 * 删除文档
 * @param {number} id 文档ID
 * @returns {Promise<R<Void>>}
 */
export function deleteDocument(id) {
  return api.delete(`/knowledge/document/${id}`)
}

/**
 * 知识库搜索（混合检索）
 * @param {string} query 搜索关键词
 * @param {number} topK 返回结果数量，默认5
 * @param {string} [kbId] 检索库业务键（V2.14.0：缺省 = 默认库）
 * @returns {Promise<R<KnowledgeSearchResult[]>>}
 */
export function searchKnowledge(query, topK = 5, kbId) {
  return api.get('/knowledge/search', {
    params: kbId ? { query, topK, kbId } : { query, topK }
  })
}

// ==================== 知识库实体（V2.14.0 R3） ====================

/**
 * 库列表（默认库置顶）
 * @returns {Promise<R<KnowledgeLibrary[]>>}
 */
export function listLibraries() {
  return api.get('/knowledgeLibrary/list')
}

/**
 * 建库
 * @param {string} name 库名称（必填唯一）
 * @param {string} [description] 描述
 * @param {number|null} [embeddingProviderId] 库级向量模型 id（null = 全局默认，V2.15.0）
 * @returns {Promise<R<KnowledgeLibrary>>}
 */
export function createLibrary(name, description, embeddingProviderId = null) {
  return api.post('/knowledgeLibrary', { name, description, embeddingProviderId })
}

/**
 * 删除库（级联软删：库 + 库内全部文档）
 * @param {string} id 库业务键
 * @returns {Promise<R<{removedDocuments: number}>>}
 */
export function deleteLibrary(id) {
  return api.delete(`/knowledgeLibrary/${id}`)
}

/**
 * 库详情（含 documentCount）
 * @param {string} id 库业务键
 * @returns {Promise<R<{library, documentCount}>>}
 */
export function getLibraryDetail(id) {
  return api.get(`/knowledgeLibrary/${id}`)
}

/**
 * 可选向量模型候选（llm_provider embedding 行；V2.15.0 建库/编辑表单下拉源）
 * @returns {Promise<R<{id, name, modelName, dimension, isActive}[]>>}
 */
export function listEmbeddingProviders() {
  return api.get('/knowledgeLibrary/embedding-providers')
}

/**
 * 触发整库重嵌入（库切换向量模型；V2.15.0 R4，仅管理员）
 * @param {string} kbId 库业务键
 * @returns {Promise<R<{alreadyRunning, targetModelId, progress}>>}
 */
export function reembedLibrary(kbId) {
  return api.post(`/knowledge/libraries/${kbId}/reembed`)
}

/**
 * 重嵌入进度查询（各模型向量行数）
 * @param {string} kbId 库业务键
 * @returns {Promise<R<{model_id, count}[]>>}
 */
export function getReembedProgress(kbId) {
  return api.get(`/knowledge/libraries/${kbId}/reembed/progress`)
}
