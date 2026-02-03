"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Camera, X, Upload } from "lucide-react"
import { cn } from "@/lib/utils"

interface ProfilePhotoUploadProps {
  currentImage?: string
  onImageChange: (imageUrl: string) => void
  firstName: string
  lastName: string
  isEditing: boolean
  size?: "sm" | "md" | "lg"
  className?: string
}

export function ProfilePhotoUpload({
  currentImage,
  onImageChange,
  firstName,
  lastName,
  isEditing,
  size = "lg",
  className
}: ProfilePhotoUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const sizeClasses = {
    sm: "h-16 w-16",
    md: "h-24 w-24", 
    lg: "h-32 w-32"
  }

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return

    const file = files[0]
    
    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file (JPG, PNG, GIF)")
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5MB")
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      onImageChange(result)
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  const removeImage = () => {
    onImageChange("")
  }

  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "relative",
          isEditing && "cursor-pointer",
          isDragging && "ring-2 ring-blue-500 ring-offset-2"
        )}
        onDrop={isEditing ? handleDrop : undefined}
        onDragOver={isEditing ? handleDragOver : undefined}
        onDragLeave={isEditing ? handleDragLeave : undefined}
        onClick={isEditing ? openFileDialog : undefined}
      >
        <Avatar className={cn("mx-auto", sizeClasses[size])}>
          <AvatarImage 
            src={currentImage || "/placeholder-user.jpg"} 
            alt={`${firstName} ${lastName}`} 
          />
          <AvatarFallback className={cn(
            "text-white font-semibold",
            size === "sm" ? "text-lg" : size === "md" ? "text-xl" : "text-2xl",
            "bg-gradient-to-r from-blue-500 to-purple-600"
          )}>
            {firstName[0]}
            {lastName[0]}
          </AvatarFallback>
        </Avatar>

        {/* Upload overlay when editing */}
        {isEditing && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={cn(
              "bg-black bg-opacity-0 hover:bg-opacity-50 transition-all duration-200 rounded-full flex items-center justify-center",
              sizeClasses[size]
            )}>
              <div className="opacity-0 hover:opacity-100 transition-opacity">
                <Camera className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        )}

        {/* Camera icon for editing */}
        {isEditing && (
          <div className="absolute -bottom-2 -right-2">
            <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors">
              <Camera className="h-4 w-4 text-white" />
            </div>
          </div>
        )}

        {/* Remove button if image exists */}
        {isEditing && currentImage && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              removeImage()
            }}
            className="absolute -top-2 -right-2 h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />

      {/* Upload instructions */}
      {isEditing && (
        <div className="mt-3 text-center">
          <p className="text-xs text-gray-500">
            Click to upload or drag & drop
          </p>
          <p className="text-xs text-gray-400">
            JPG, PNG, GIF up to 5MB
          </p>
        </div>
      )}
    </div>
  )
} 