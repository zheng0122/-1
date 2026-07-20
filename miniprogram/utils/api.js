const BASE_URL = 'http://localhost:8080/api'

const request = function (options) {
  const { url, method = 'GET', data = {}, header = {}, showLoading = true, showError = true } = options

  return new Promise((resolve, reject) => {
    if (showLoading) {
      wx.showLoading({ title: '加载中...', mask: true })
    }

    const token = wx.getStorageSync('token')
    const defaultHeader = {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    }

    wx.request({
      url: BASE_URL + url,
      method: method.toUpperCase(),
      data: data,
      header: { ...defaultHeader, ...header },
      success: (res) => {
        if (showLoading) {
          wx.hideLoading()
        }

        if (res.statusCode === 200) {
          if (res.data.code === 200) {
            resolve(res.data.data)
          } else {
            if (showError) {
              wx.showToast({ title: res.data.message || '请求失败', icon: 'none' })
            }
            reject(new Error(res.data.message || '请求失败'))
          }
        } else {
          if (showError) {
            wx.showToast({ title: '服务器错误', icon: 'none' })
          }
          reject(new Error('服务器错误'))
        }
      },
      fail: (err) => {
        if (showLoading) {
          wx.hideLoading()
        }

        if (showError) {
          wx.showToast({ title: '网络请求失败', icon: 'none' })
        }
        reject(err)
      }
    })
  })
}

const api = {
  users: {
    login: function (code) {
      return request({
        url: '/users/login',
        method: 'POST',
        data: { code }
      })
    },
    getById: function (id) {
      return request({
        url: `/users/${id}`
      })
    },
    update: function (id, data) {
      return request({
        url: `/users/${id}`,
        method: 'PUT',
        data: data
      })
    }
  },

  products: {
    getAll: function () {
      return request({
        url: '/products'
      })
    },
    getById: function (id) {
      return request({
        url: `/products/${id}`
      })
    },
    search: function (keyword) {
      return request({
        url: `/products/search?keyword=${encodeURIComponent(keyword)}`
      })
    },
    getHot: function () {
      return request({
        url: '/products/hot'
      })
    },
    getNew: function () {
      return request({
        url: '/products/new'
      })
    },
    filter: function (skinType, problem) {
      let url = '/products/filter'
      const params = []
      if (skinType) params.push(`skinType=${skinType}`)
      if (problem) params.push(`problem=${problem}`)
      if (params.length > 0) url += '?' + params.join('&')
      return request({ url })
    }
  },

  skinRecords: {
    analyze: function (userId, image) {
      return request({
        url: '/skin-records/analyze',
        method: 'POST',
        data: { userId, image }
      })
    },
    getByUserId: function (userId) {
      return request({
        url: `/skin-records/user/${userId}`
      })
    },
    getById: function (id) {
      return request({
        url: `/skin-records/${id}`
      })
    },
    create: function (userId, data) {
      return request({
        url: '/skin-records',
        method: 'POST',
        data: { userId, ...data }
      })
    }
  },

  favorites: {
    getByUserId: function (userId) {
      return request({
        url: `/favorites/user/${userId}`
      })
    },
    check: function (userId, productId) {
      return request({
        url: `/favorites/check?userId=${userId}&productId=${productId}`
      })
    },
    add: function (userId, productId) {
      return request({
        url: '/favorites',
        method: 'POST',
        data: { userId, productId }
      })
    },
    remove: function (userId, productId) {
      return request({
        url: '/favorites',
        method: 'DELETE',
        data: { userId, productId }
      })
    },
    count: function (userId) {
      return request({
        url: `/favorites/count/${userId}`
      })
    }
  },

  orders: {
    create: function (userId, productId) {
      return request({
        url: '/orders',
        method: 'POST',
        data: { userId, productId }
      })
    },
    getByUserId: function (userId) {
      return request({
        url: `/orders/user/${userId}`
      })
    },
    getByStatus: function (userId, status) {
      return request({
        url: `/orders/user/${userId}/status/${status}`
      })
    },
    getById: function (id) {
      return request({
        url: `/orders/${id}`
      })
    },
    updateStatus: function (id, status) {
      return request({
        url: `/orders/${id}/status`,
        method: 'PUT',
        data: { status }
      })
    },
    count: function (userId) {
      return request({
        url: `/orders/count/${userId}`
      })
    }
  }
}

module.exports = {
  request,
  api
}