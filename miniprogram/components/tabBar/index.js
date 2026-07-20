Component({
  properties: {
    currentPage: {
      type: String,
      value: 'home'
    }
  },

  data: {
    tabs: [
      { id: 'home', label: '首页', icon: '🏠' },
      { id: 'skin-test', label: '测肤', icon: '📷' },
      { id: 'recommendations', label: '推荐', icon: '🛍️' },
      { id: 'mall', label: '商城', icon: '🏪' },
      { id: 'profile', label: '我的', icon: '👤' }
    ]
  },

  methods: {
    switchTab: function (e) {
      const tabId = e.currentTarget.dataset.tabid
      const currentPage = this.properties.currentPage
      
      if (tabId === currentPage) {
        return
      }

      const pages = {
        'home': '/pages/home/index',
        'skin-test': '/pages/skin-test/index',
        'recommendations': '/pages/recommendations/index',
        'mall': '/pages/mall/index',
        'profile': '/pages/profile/index'
      }

      wx.redirectTo({
        url: pages[tabId]
      })
    }
  }
})