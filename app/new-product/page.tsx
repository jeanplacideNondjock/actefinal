"use client"
import React, { useEffect, useState } from 'react'
import Wrapper from '../components/Wrapper'
import { useUser } from '@clerk/nextjs'
import { Category } from '@prisma/client'
import { FormDataType } from '../type'
import { createProduct, readCategories } from '../actions'
import { FileImage } from 'lucide-react'
import ProductImage from '../components/ProductImage'
import { toast } from 'react-toastify'
import { useRouter } from 'next/navigation'

const Page = () => {
  const { user } = useUser()
  const email = user?.primaryEmailAddress?.emailAddress as string
  const router = useRouter()

  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [formData, setFormData] = useState<FormDataType>({
    name: "",
    description: "",
    price: 0,
    categoryId: "",
    unit: "",
    imageUrl: ""
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData({ 
      ...formData, 
      [name]: name === 'price' ? parseFloat(value) || 0 : value 
    })
  }

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        if (email) {
          const data = await readCategories(email)
          if (data) setCategories(data)
        }
      } catch (error) {
        console.error("Erreur lors du chargement des catégories", error)
      }
    }
    fetchCategories()
  }, [email])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null
    setFile(selectedFile)
    if (selectedFile) {
      // Libérer l'URL précédente si elle existe
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      const url = URL.createObjectURL(selectedFile)
      setPreviewUrl(url)
    }
  }

  const handleSubmit = async () => {
    // Vérifie les champs du formulaire
    if (!formData.name || !formData.description || !formData.price || !formData.categoryId || !formData.unit) {
      toast.error("Veuillez remplir tous les champs du formulaire.")
      return
    }

    if (!file) {
      toast.error("Veuillez sélectionner une image.")
      return
    }

    try {
      const imageData = new FormData()
      imageData.append("file", file)

      const res = await fetch("/api/upload", {
        method: "POST",
        body: imageData
      })

      if (!res.ok) {
        throw new Error(`Erreur upload: ${res.status}`)
      }

      const data = await res.json()

      if (!data.success) {
        throw new Error("Erreur lors de l'upload de l'image.")
      }

      // Créer un nouvel objet formData avec l'URL de l'image
      const productData = { 
        ...formData, 
        imageUrl: data.path || data.url || "" 
      }

      // Création du produit
      await createProduct(productData, email)

      toast.success("Produit créé avec succès")
      router.push("/products")

    } catch (error) {
      console.error(error)
      toast.error("Il y a eu une erreur lors de la création du produit")
    }
  }

  // Nettoyer l'URL d'objet blob lors du démontage
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  return (
    <Wrapper>
      <div className='flex justify-center items-center min-h-screen p-4'>
        <div className='w-full max-w-6xl'>
          <h1 className='text-2xl font-bold mb-6'>
            Créer un produit
          </h1>

          <section className='flex flex-col md:flex-row gap-8'>
            <div className='space-y-4 md:w-1/2'>
              <input
                type="text"
                name="name"
                placeholder="Nom"
                className='input input-bordered w-full'
                value={formData.name}
                onChange={handleChange}
              />
              <textarea
                name="description"
                placeholder="Description"
                className='textarea textarea-bordered w-full h-32'
                value={formData.description}
                onChange={handleChange}
              />

              <input
                type="number"
                name="price"
                placeholder="Prix"
                className='input input-bordered w-full'
                value={formData.price || ""}
                onChange={handleChange}
                min="0"
                step="0.01"
              />

              <select
                className='select select-bordered w-full'
                value={formData.categoryId}
                onChange={handleChange}
                name='categoryId'
              >
                <option value="">Sélectionner une catégorie</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <select
                className='select select-bordered w-full'
                value={formData.unit}
                onChange={handleChange}
                name='unit'
              >
                <option value="">Sélectionner l&apos;unité</option>
                <option value="g">Gramme</option>
                <option value="kg">Kilogramme</option>
                <option value="l">Litre</option>
                <option value="m">Mètre</option>
                <option value="cm">Centimètre</option>
                <option value="h">Heure</option>
                <option value="pcs">Pièces</option>
              </select>

              <input
                type="file"
                accept='image/*'
                className='file-input file-input-bordered w-full'
                onChange={handleFileChange}
              />

              <button 
                onClick={handleSubmit} 
                className='btn btn-primary w-full mt-4'
              >
                Créer le produit
              </button>
            </div>

            <div className='md:w-1/2 border-2 border-primary rounded-3xl p-5 flex justify-center items-center min-h-[300px]'>
              {previewUrl ? (
                <ProductImage
                  src={previewUrl}
                  alt="Aperçu de l'image"
                  heightClass='h-64'
                  widthClass='w-64'
                />
              ) : (
                <div className='text-center'>
                  <FileImage className='h-10 w-10 text-primary mx-auto mb-2' strokeWidth={1} />
                  <p className='text-gray-500'>Aperçu de l&apos;image</p>
                  <p className='text-sm text-gray-400'>L&apos;image sélectionnée apparaîtra ici</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </Wrapper>
  )
}

export default Page