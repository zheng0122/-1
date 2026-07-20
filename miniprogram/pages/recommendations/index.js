const app = getApp()
const { api } = require('../../utils/api')

Page({
  data: {
    activeTab: 'smart',
    tabs: [
      { id: 'smart', label: '智能推荐' },
      { id: 'hot', label: '热门榜单' },
      { id: 'new', label: '新品上市' }
    ],
    products: [],
    favorites: [],
    showFilter: false,
    selectedSkinType: '',
    selectedProblem: '',
    skinTypes: [
      { label: '油性肌肤', value: 'oily' },
      { label: '干性肌肤', value: 'dry' },
      { label: '混合性肌肤', value: 'combination' },
      { label: '敏感性肌肤', value: 'sensitive' }
    ],
    problems: [
      { label: '痘痘', value: 'acne' },
      { label: '敏感', value: 'sensitive' },
      { label: '暗沉', value: 'dark' },
      { label: '细纹', value: 'wrinkles' },
      { label: '毛孔粗大', value: 'pores' },
      { label: '黑头粉刺', value: 'blackheads' }
    ],
    skinTypeMap: { oily: '油性肌肤', dry: '干性肌肤', combination: '混合性肌肤', sensitive: '敏感性肌肤' },
    problemMap: { acne: '痘痘', sensitive: '敏感', dark: '暗沉', wrinkles: '细纹', pores: '毛孔粗大', blackheads: '黑头粉刺' },
    effectProblemMap: { acne: ['acne-control'], sensitive: ['repair'], dark: ['brightening'], wrinkles: ['anti-aging'], pores: ['acne-control'], blackheads: ['acne-control'] },
    previewVisible: false,
    previewImages: [],
    previewIndex: 0,
    defaultImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=skincare%20product%20placeholder%20elegant%20minimal&image_size=square',
    loading: false
  },

  onLoad: function () {
    if (!app.globalData.isLoggedIn) {
      wx.navigateTo({ url: '/pages/login/index' })
      return
    }
    
    this.loadData()
    this.loadFavorites()
  },

  loadData: async function () {
    this.setData({ loading: true })
    
    try {
      const products = await api.products.getAll()
      
      const formattedProducts = products.map(p => ({
        id: String(p.id),
        name: p.name,
        brand: p.brand,
        price: p.price,
        description: p.description,
        imageUrl: p.imageUrl,
        suitableSkin: p.suitableSkin ? p.suitableSkin.split(',') : [],
        effects: p.effects ? p.effects.split(',') : [],
        isHot: p.isHot || false,
        isNew: p.isNew || false,
        loaded: false
      }))
      
      this.setData({ products: formattedProducts })
    } catch (err) {
      console.error('Load products failed:', err)
      this.loadMockData()
    } finally {
      this.setData({ loading: false })
    }
  },

  loadMockData: function () {
    this.setData({
      products: [
        { id: '1', name: '臻颜修护精华液', brand: 'SK-II', price: 1590, description: '蕴含高浓度PITERA精华，深层修护肌肤，提升肌肤透明度', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20skincare%20serum%20bottle%20pink%20background&image_size=square', suitableSkin: ['oily', 'dry', 'combination', 'sensitive'], effects: ['repair', 'hydrating', 'brightening'], isHot: true, isNew: false, loaded: false },
        { id: '2', name: '水润保湿面霜', brand: '兰蔻', price: 890, description: '深层补水保湿，改善干燥肌肤，令肌肤水润透亮', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=moisturizing%20cream%20jar%20elegant%20white&image_size=square', suitableSkin: ['dry', 'combination'], effects: ['hydrating'], isHot: true, isNew: false, loaded: false },
        { id: '3', name: '控油清爽乳液', brand: '资生堂', price: 450, description: '调节油脂分泌，保持肌肤清爽，收缩毛孔', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=oil%20control%20lotion%20bottle%20green%20fresh&image_size=square', suitableSkin: ['oily', 'combination'], effects: ['acne-control'], isHot: false, isNew: true, loaded: false },
        { id: '4', name: '敏感肌专用套装', brand: '雅漾', price: 580, description: '专为敏感肌设计，温和修护，舒缓肌肤不适', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sensitive%20skin%20skincare%20set%20gentle%20packaging&image_size=square', suitableSkin: ['sensitive'], effects: ['repair'], isHot: false, isNew: false, loaded: false },
        { id: '5', name: '美白淡斑精华', brand: '黛珂', price: 1280, description: '淡化色斑，提亮肤色，改善暗沉', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=whitening%20serum%20bottle%20elegant%20purple&image_size=square', suitableSkin: ['oily', 'dry', 'combination'], effects: ['brightening'], isHot: true, isNew: true, loaded: false },
        { id: '6', name: '抗老化眼霜', brand: '欧莱雅', price: 390, description: '淡化细纹，紧致眼周，焕发年轻光彩', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=anti%20aging%20eye%20cream%20jar%20gold%20elegant&image_size=square', suitableSkin: ['dry', 'combination'], effects: ['anti-aging'], isHot: false, isNew: false, loaded: false },
        { id: '7', name: '祛痘精华', brand: '理肤泉', price: 280, description: '针对性祛痘，淡化痘印，改善肌肤问题', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=acne%20treatment%20serum%20bottle%20blue%20medical&image_size=square', suitableSkin: ['oily', 'combination'], effects: ['acne-control'], isHot: false, isNew: true, loaded: false },
        { id: '8', name: '焕亮精华', brand: '修丽可', price: 980, description: '深层提亮，改善暗沉，还原健康肤色', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=brightening%20serum%20bottle%20gold%20elegant&image_size=square', suitableSkin: ['oily', 'dry', 'combination'], effects: ['brightening'], isHot: true, isNew: false, loaded: false }
      ]
    })
  },

  loadFavorites: async function () {
    const userId = app.globalData.userInfo?.id || '1'
    
    try {
      const favorites = await api.favorites.getByUserId(userId)
      const favoriteIds = favorites.map(f => String(f.id))
      this.setData({ favorites: favoriteIds })
    } catch (err) {
      const favorites = wx.getStorageSync('favorites') || []
      this.setData({ favorites })
    }
  },

  switchTab: async function (e) {
    const tabId = e.currentTarget.dataset.tabid
    this.setData({ activeTab: tabId })
    
    try {
      let products
      if (tabId === 'hot') {
        products = await api.products.getHot()
      } else if (tabId === 'new') {
        products = await api.products.getNew()
      } else {
        products = await api.products.getAll()
      }
      
      this.setData({ 
        products: products.map(p => ({
          id: String(p.id),
          name: p.name,
          brand: p.brand,
          price: p.price,
          description: p.description,
          imageUrl: p.imageUrl,
          suitableSkin: p.suitableSkin ? p.suitableSkin.split(',') : [],
          effects: p.effects ? p.effects.split(',') : [],
          loaded: false
        }))
      })
    } catch (err) {
      console.error('Switch tab failed:', err)
    }
  },

  openFilter: function () {
    this.setData({ showFilter: true })
  },

  closeFilter: function () {
    this.setData({ showFilter: false })
  },

  selectSkinType: function (e) {
    const value = e.currentTarget.dataset.value
    this.setData({ selectedSkinType: this.data.selectedSkinType === value ? '' : value })
  },

  selectProblem: function (e) {
    const value = e.currentTarget.dataset.value
    this.setData({ selectedProblem: this.data.selectedProblem === value ? '' : value })
  },

  applyFilters: async function () {
    this.setData({ showFilter: false })
    
    const { selectedSkinType, selectedProblem } = this.data
    
    try {
      const products = await api.products.filter(selectedSkinType, selectedProblem)
      
      this.setData({ 
        products: products.map(p => ({
          id: String(p.id),
          name: p.name,
          brand: p.brand,
          price: p.price,
          description: p.description,
          imageUrl: p.imageUrl,
          suitableSkin: p.suitableSkin ? p.suitableSkin.split(',') : [],
          effects: p.effects ? p.effects.split(',') : [],
          loaded: false
        }))
      })
    } catch (err) {
      console.error('Apply filters failed:', err)
    }
  },

  clearSkinType: function () {
    this.setData({ selectedSkinType: '' })
  },

  clearProblem: function () {
    this.setData({ selectedProblem: '' })
  },

  clearAllFilters: function () {
    this.setData({ selectedSkinType: '', selectedProblem: '' })
    this.loadData()
  },

  getFilteredProducts: function () {
    let products = this.data.products

    switch (this.data.activeTab) {
      case 'smart':
        products = products.filter(p => p.effects.length > 0)
        break
      case 'hot':
        products = products.filter(p => p.isHot)
        break
      case 'new':
        products = products.filter(p => p.isNew)
        break
    }

    if (this.data.selectedSkinType) {
      products = products.filter(p => p.suitableSkin.includes(this.data.selectedSkinType))
    }

    if (this.data.selectedProblem) {
      const targetEffects = this.data.effectProblemMap[this.data.selectedProblem] || []
      products = products.filter(p => p.effects.some(effect => targetEffects.includes(effect)))
    }

    return products
  },

  goToProductDetail: function (e) {
    const productId = e.currentTarget.dataset.productid
    wx.navigateTo({ url: `/pages/product-detail/index?id=${productId}` })
  },

  toggleFavorite: async function (e) {
    const productId = e.currentTarget.dataset.productid
    const userId = app.globalData.userInfo?.id || '1'
    
    let favorites = this.data.favorites
    
    try {
      if (favorites.includes(productId)) {
        await api.favorites.remove(userId, productId)
        favorites = favorites.filter(id => id !== productId)
        wx.showToast({ title: '已取消收藏', icon: 'none' })
      } else {
        await api.favorites.add(userId, productId)
        favorites.push(productId)
        wx.showToast({ title: '已收藏', icon: 'success' })
      }
      
      wx.setStorageSync('favorites', favorites)
      this.setData({ favorites })
    } catch (err) {
      if (favorites.includes(productId)) {
        favorites = favorites.filter(id => id !== productId)
        wx.showToast({ title: '已取消收藏', icon: 'none' })
      } else {
        favorites.push(productId)
        wx.showToast({ title: '已收藏', icon: 'success' })
      }
      
      wx.setStorageSync('favorites', favorites)
      this.setData({ favorites })
    }
  },

  isFavorite: function (productId) {
    return this.data.favorites.includes(productId)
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