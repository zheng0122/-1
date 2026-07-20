const app = getApp()
const { api } = require('../../utils/api')

Page({
  data: {
    searchQuery: '',
    categories: [
      { id: '1', name: '全部' },
      { id: '2', name: '护肤' },
      { id: '3', name: '美妆' },
      { id: '4', name: '防晒' },
      { id: '5', name: '精华' },
      { id: '6', name: '面膜' },
      { id: '7', name: '洁面' },
      { id: '8', name: '彩妆' }
    ],
    activeCategory: '1',
    products: [],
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
        category: p.category || '护肤',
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
        { id: '1', name: '臻颜修护精华液', brand: 'SK-II', price: 1590, description: '蕴含高浓度PITERA精华，深层修护肌肤', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20skincare%20serum%20bottle%20pink%20background&image_size=square', category: '精华', loaded: false },
        { id: '2', name: '水润保湿面霜', brand: '兰蔻', price: 890, description: '深层补水保湿，改善干燥肌肤', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=moisturizing%20cream%20jar%20elegant%20white&image_size=square', category: '护肤', loaded: false },
        { id: '3', name: '控油清爽乳液', brand: '资生堂', price: 450, description: '调节油脂分泌，保持肌肤清爽', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=oil%20control%20lotion%20bottle%20green%20fresh&image_size=square', category: '护肤', loaded: false },
        { id: '4', name: '敏感肌专用套装', brand: '雅漾', price: 580, description: '专为敏感肌设计，温和修护', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sensitive%20skin%20skincare%20set%20gentle%20packaging&image_size=square', category: '护肤', loaded: false },
        { id: '5', name: '清爽防晒霜', brand: '安热沙', price: 380, description: '高效防晒，清爽不油腻', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sunscreen%20cream%20tube%20orange%20summer&image_size=square', category: '防晒', loaded: false },
        { id: '6', name: '补水面膜', brand: '美即', price: 128, description: '深层补水，焕发光彩', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=face%20mask%20sheet%20packaging%20blue%20hydrating&image_size=square', category: '面膜', loaded: false }
      ]
    })
  },

  onSearch: async function (e) {
    const query = e.detail.value
    this.setData({ searchQuery: query })
    
    if (query.trim()) {
      try {
        const products = await api.products.search(query)
        this.setData({ 
          products: products.map(p => ({
            id: String(p.id),
            name: p.name,
            brand: p.brand,
            price: p.price,
            description: p.description,
            imageUrl: p.imageUrl,
            category: p.category || '护肤',
            loaded: false
          })) 
        })
      } catch (err) {
        console.error('Search failed:', err)
      }
    } else {
      this.loadData()
    }
  },

  switchCategory: async function (e) {
    const categoryId = e.currentTarget.dataset.categoryid
    const categoryName = this.data.categories.find(c => c.id === categoryId)?.name
    
    this.setData({ activeCategory: categoryId })
    
    if (categoryName === '全部') {
      this.loadData()
    } else {
      try {
        const products = await api.products.getAll()
        const filtered = products.filter(p => p.category === categoryName)
        this.setData({ 
          products: filtered.map(p => ({
            id: String(p.id),
            name: p.name,
            brand: p.brand,
            price: p.price,
            description: p.description,
            imageUrl: p.imageUrl,
            category: p.category || '护肤',
            loaded: false
          })) 
        })
      } catch (err) {
        console.error('Filter by category failed:', err)
      }
    }
  },

  getFilteredProducts: function () {
    let products = this.data.products
    
    if (this.data.searchQuery) {
      const query = this.data.searchQuery.toLowerCase()
      products = products.filter(p => 
        p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query)
      )
    }
    
    if (this.data.activeCategory !== '1') {
      const category = this.data.categories.find(c => c.id === this.data.activeCategory)
      if (category) {
        products = products.filter(p => p.category === category.name)
      }
    }
    
    return products
  },

  goToProductDetail: function (e) {
    const productId = e.currentTarget.dataset.productid
    wx.navigateTo({ url: `/pages/product-detail/index?id=${productId}` })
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