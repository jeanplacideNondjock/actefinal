'use client'

import React, { useEffect, useState } from 'react'
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell, 
  LabelList,
  CartesianGrid
} from 'recharts'
import { ChartData } from '../type'
import { getProductCategoryDistribution } from '../actions'
import EmptyState from './EmptyState'

interface CategoryChartProps {
  email: string
}

const CategoryChart: React.FC<CategoryChartProps> = ({ email }) => {
  const [data, setData] = useState<ChartData[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Couleurs personnalisables
  const COLORS = [
    '#F1D2BF', '#E6B8A2', '#D99E85', '#CC8468', '#BF6A4B'
  ]

  const fetchCategoryDistribution = async () => {
    if (!email) return
    
    setIsLoading(true)
    setError(null)
    
    try {
      const distributionData = await getProductCategoryDistribution(email)
      if (distributionData && Array.isArray(distributionData)) {
        setData(distributionData)
      } else {
        setData([])
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des catégories:', error)
      setError('Impossible de charger les données')
      setData([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategoryDistribution()
  }, [email])

  // Formatteur pour l'axe X
  const formatXAxis = (value: string) => {
    return value.length > 10 ? `${value.substring(0, 10)}...` : value
  }

  // Tooltip personnalisé
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{payload[0].payload.name}</p>
          <p className="text-primary font-bold">
            {payload[0].value} produit{payload[0].value > 1 ? 's' : ''}
          </p>
        </div>
      )
    }
    return null
  }

  // État de chargement
  if (isLoading) {
    return (
      <div className="w-full border-2 border-base-200 mt-4 p-4 rounded-3xl">
        <h2 className="text-xl font-bold mb-4">
          5 catégories avec le plus de produits
        </h2>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-500">Chargement des données...</p>
          </div>
        </div>
      </div>
    )
  }

  // État d'erreur
  if (error) {
    return (
      <div className="w-full border-2 border-base-200 mt-4 p-4 rounded-3xl">
        <h2 className="text-xl font-bold mb-4">
          5 catégories avec le plus de produits
        </h2>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <p className="text-error font-semibold mb-2">Erreur</p>
            <p className="text-gray-600">{error}</p>
            <button 
              onClick={fetchCategoryDistribution}
              className="mt-4 btn btn-sm btn-outline"
            >
              Réessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  // État vide
  if (data.length === 0) {
    return (
      <div className="w-full border-2 border-base-200 mt-4 p-4 rounded-3xl">
        <h2 className="text-xl font-bold mb-4">
          5 catégories avec le plus de produits
        </h2>
        <EmptyState
          message="Aucune catégorie pour le moment"
          subMessage="Les catégories apparaîtront ici une fois créées"
          IconComponent="Group"
          actionText="Créer une catégorie"
          onAction={() => console.log('Action clicked')} // Remplacer par votre logique
        />
      </div>
    )
  }

  return (
    <div className="w-full border-2 border-base-200 mt-4 p-4 rounded-3xl">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">
          5 catégories avec le plus de produits
        </h2>
        <button 
          onClick={fetchCategoryDistribution}
          className="btn btn-sm btn-ghost"
          title="Actualiser"
        >
          ⟳
        </button>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 20,
            }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              vertical={false}
              stroke="#f0f0f0"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: '#793205',
                fontWeight: 600,
              }}
              interval={0}
              tickFormatter={formatXAxis}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: '#666',
              }}
              label={{
                value: 'Nombre de produits',
                angle: -90,
                position: 'insideLeft',
                offset: -10,
                style: { textAnchor: 'middle', fill: '#666' }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="value"
              radius={[8, 8, 0, 0]}
              barSize={40}
              name="Produits"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]}
                  strokeWidth={2}
                  stroke={COLORS[index % COLORS.length]}
                  opacity={0.9}
                  className="hover:opacity-100 transition-opacity duration-200"
                />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                fill="#793205"
                fontSize={14}
                fontWeight="bold"
                formatter={(value: number) => value}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Légende des couleurs */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex flex-wrap gap-3 justify-center">
          {data.map((item, index) => (
            <div key={item.name} className="flex items-center">
              <div 
                className="w-3 h-3 rounded mr-2"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              ></div>
              <span className="text-sm text-gray-700">
                {item.name}: <strong>{item.value}</strong> produit{item.value > 1 ? 's' : ''}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CategoryChart