const app = getApp()
const { api } = require('../../utils/api')

Page({
  data: {
    products: [],
    dailyTips: [],
    categories: [],
    currentSkinType: 'combination',
    showSearch: false,
    searchQuery: '',
    searchHistory: [],
    hotSearch: ['SK-II', '兰蔻', '防晒霜', '精华液', '面膜'],
    filteredProducts: [],
    previewVisible: false,
    previewImages: [],
    previewIndex: 0,
    defaultImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=skincare%20product%20placeholder%20elegant%20minimal&image_size=square',
    loading: false
  },

  onLoad: function () {
    this.loadData()
    this.loadSearchHistory()
  },

  loadData: async function () {
    this.setData({ loading: true })
    
    const skinTypeMap = {
      oily: '油性肌肤',
      dry: '干性肌肤',
      combination: '混合性肌肤',
      sensitive: '敏感性肌肤'
    }

    try {
      const [products, hotProducts] = await Promise.all([
        api.products.getAll(),
        api.products.getHot()
      ])

      const allProducts = products.map(p => ({
        id: String(p.id),
        name: p.name,
        brand: p.brand,
        price: p.price,
        imageUrl: p.imageUrl,
        suitableSkin: p.suitableSkin ? p.suitableSkin.split(',') : [],
        effects: p.effects ? p.effects.split(',') : [],
        loaded: false
      }))

      this.setData({
        currentSkinType: app.globalData.currentSkinType,
        skinTypeName: skinTypeMap[app.globalData.currentSkinType] || '混合性肌肤',
        dailyTips: [
          {
            id: '1',
            title: '今日护肤贴士',
            content: '夏季炎热，皮肤容易出油，建议使用清爽型护肤品，注意补水保湿',
            imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=skincare%20tips%20summer%20beauty%20water%20droplets&image_size=square'
          }
        ],
        categories: [
          { id: '1', name: '护肤', icon: 'Droplets' },
          { id: '2', name: '美妆', icon: 'Palette' },
          { id: '3', name: '防晒', icon: 'Sun' },
          { id: '4', name: '精华', icon: 'Wand2' },
          { id: '5', name: '面膜', icon: 'Heart' },
          { id: '6', name: '洁面', icon: 'Droplets' }
        ],
        products: allProducts.filter(p => p.suitableSkin.includes(app.globalData.currentSkinType)),
        allProducts: allProducts,
        hotProducts: hotProducts.map(p => ({
          id: String(p.id),
          name: p.name,
          brand: p.brand,
          price: p.price,
          imageUrl: p.imageUrl,
          loaded: false
        }))
      })
    } catch (err) {
      console.error('Load data failed:', err)
      this.loadMockData()
    } finally {
      this.setData({ loading: false })
    }
  },

  loadMockData: function () {
    const skinTypeMap = {
      oily: '油性肌肤',
      dry: '干性肌肤',
      combination: '混合性肌肤',
      sensitive: '敏感性肌肤'
    }

    const allProducts = [
      { id: '1', name: '臻颜修护精华液', brand: 'SK-II', price: 1590, imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20skincare%20serum%20bottle%20pink%20background&image_size=square', suitableSkin: ['oily', 'dry', 'combination', 'sensitive'], effects: ['repair', 'hydrating', 'brightening'], loaded: false },
      { id: '2', name: '水润保湿面霜', brand: '兰蔻', price: 890, imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=moisturizing%20cream%20jar%20elegant%20white&image_size=square', suitableSkin: ['dry', 'combination'], effects: ['hydrating'], loaded: false },
      { id: '3', name: '控油清爽乳液', brand: '资生堂', price: 450, imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=oil%20control%20lotion%20bottle%20green%20fresh&image_size=square', suitableSkin: ['oily', 'combination'], effects: ['acne-control'], loaded: false },
      { id: '4', name: '敏感肌专用套装', brand: '雅漾', price: 580, imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sensitive%20skin%20skincare%20set%20gentle%20packaging&image_size=square', suitableSkin: ['sensitive'], effects: ['repair'], loaded: false },
      { id: '5', name: '清爽防晒霜', brand: '安热沙', price: 380, imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sunscreen%20cream%20tube%20orange%20summer&image_size=square', suitableSkin: ['oily', 'dry', 'combination'], effects: ['sun-protection'], loaded: false },
      { id: '6', name: '补水面膜', brand: '美即', price: 128, imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=face%20mask%20sheet%20packaging%20blue%20hydrating&image_size=square', suitableSkin: ['dry', 'combination'], effects: ['hydrating'], loaded: false }
    ]

    this.setData({
      currentSkinType: app.globalData.currentSkinType,
      skinTypeName: skinTypeMap[app.globalData.currentSkinType] || '混合性肌肤',
      dailyTips: [{ id: '1', title: '今日护肤贴士', content: '夏季炎热，皮肤容易出油，建议使用清爽型护肤品，注意补水保湿', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=skincare%20tips%20summer%20beauty%20water%20droplets&image_size=square' }],
      categories: [{ id: '1', name: '护肤' }, { id: '2', name: '美妆' }, { id: '3', name: '防晒' }, { id: '4', name: '精华' }, { id: '5', name: '面膜' }, { id: '6', name: '洁面' }],
      products: allProducts.filter(p => p.suitableSkin.includes(app.globalData.currentSkinType)),
      allProducts: allProducts,
      hotProducts: allProducts.slice(0, 4)
    })
  },

  loadSearchHistory: function () {
    const history = wx.getStorageSync('searchHistory') || []
    this.setData({ searchHistory: history.slice(0, 10) })
  },

  openSearch: function () {
    this.setData({ showSearch: true })
  },

  closeSearch: function () {
    this.setData({ showSearch: false, searchQuery: '', filteredProducts: [] })
  },

  onSearchInput: async function (e) {
    const query = e.detail.value
    this.setData({ searchQuery: query })
    
    if (query.trim()) {
      try {
        const products = await api.products.search(query)
        const filtered = products.map(p => ({
          id: String(p.id),
          name: p.name,
          brand: p.brand,
          price: p.price,
          imageUrl: p.imageUrl,
          suitableSkin: p.suitableSkin ? p.suitableSkin.split(',') : []
        }))
        this.setData({ filteredProducts: filtered })
      } catch (err) {
        const filtered = this.data.allProducts.filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.brand.toLowerCase().includes(query.toLowerCase())
        )
        this.setData({ filteredProducts: filtered })
      }
    } else {
      this.setData({ filteredProducts: [] })
    }
  },

  searchByHistory: function (e) {
    const keyword = e.currentTarget.dataset.keyword
    this.performSearch(keyword)
  },

  searchByHot: function (e) {
    const keyword = e.currentTarget.dataset.keyword
    this.performSearch(keyword)
  },

  performSearch: async function (keyword) {
    this.setData({ searchQuery: keyword })
    
    try {
      const products = await api.products.search(keyword)
      this.setData({ filteredProducts: products.map(p => ({
        id: String(p.id),
        name: p.name,
        brand: p.brand,
        price: p.price,
        imageUrl: p.imageUrl
      })) })
    } catch (err) {
      const filtered = this.data.allProducts.filter(p => 
        p.name.toLowerCase().includes(keyword.toLowerCase()) ||
        p.brand.toLowerCase().includes(keyword.toLowerCase())
      )
      this.setData({ filteredProducts: filtered })
    }
    
    this.saveSearchHistory(keyword)
  },

  saveSearchHistory: function (keyword) {
    let history = wx.getStorageSync('searchHistory') || []
    history = history.filter(k => k !== keyword)
    history.unshift(keyword)
    history = history.slice(0, 10)
    wx.setStorageSync('searchHistory', history)
    this.setData({ searchHistory: history })
  },

  clearHistory: function () {
    wx.removeStorageSync('searchHistory')
    this.setData({ searchHistory: [] })
  },

  goToSkinTest: function () {
    wx.redirectTo({ url: '/pages/skin-test/index' })
  },

  goToProductDetail: function (e) {
    const productId = e.currentTarget.dataset.productid
    this.closeSearch()
    wx.navigateTo({ url: `/pages/product-detail/index?id=${productId}` })
  },

  goToMall: function () {
    wx.redirectTo({ url: '/pages/mall/index' })
  },

  openImagePreview: function (e) {
    const imageUrl = e.currentTarget.dataset.imageurl
    if (imageUrl) {
      this.setData({ previewVisible: true, previewImages: [imageUrl], previewIndex: 0 })
    }
  },

  closeImagePreview: function () {
    this.setData({ previewVisible: false })
  },

  onPreviewChange: function (e) {
    this.setData({ previewIndex: e.detail.index })
  },

  onImageLoad: function (e) {
    const index = e.currentTarget.dataset.index
    const products = this.data.products
    if (products[index]) {
      products[index].loaded = true
      this.setData({ products })
    }
  },

  onImageError: function (e) {
    const index = e.currentTarget.dataset.index
    const products = this.data.products
    if (products[index]) {
      products[index].imageUrl = this.data.defaultImage
      products[index].loaded = true
      this.setData({ products })
    }
  }
})