'use client'

import { createElement, useEffect, useRef, type ReactNode } from 'react'

export type RevealVariant =
  | 'fade-rise'
  | 'stagger'
  | 'rule-draw'
  | 'mask-wipe'
  | 'lift'
  | 'none'

export type RevealTag = 'div' | 'span' | 'ul' | 'ol' | 'li' | 'section' | 'article' | 'figure' | 'p'

interface RevealProps {
  children?: ReactNode
  /** Entrance style. Sections are assigned distinct variants so the page
   *  never reads as one animation repeated eleven times. */
  variant?: RevealVariant
  /** Seconds before the entrance starts. */
  delay?: number
  /** Seconds between children. `stagger` only. */
  step?: number
  /** Fraction of the element that must be visible to trigger. */
  amount?: number
  /** Re-run every time the element re-enters the viewport. */
  repeat?: boolean
  as?: RevealTag
  className?: string
}

// Content is visible in the server HTML. Animate only below-the-fold entries.
export function Reveal({ children, as='div', className, variant='fade-rise', delay=0,
  step=0.06, amount=0.25, repeat=false }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const node = ref.current
    if (!node || variant === 'none' || !window.IntersectionObserver ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animations = new Set<Animation>()
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      if (!repeat) observer.disconnect()
      // Never hide content already on screen during hydration or anchor navigation.
      if (entry.boundingClientRect.top < window.innerHeight * 0.55) return
      const targets = variant === 'stagger' ? Array.from(node.children) : [node]
      targets.forEach((target,i) => {
        const start: Keyframe = variant === 'rule-draw'
          ? { transform:'scaleX(0)', transformOrigin:'left' }
          : variant === 'mask-wipe' ? { clipPath:'inset(0 0 100% 0)' }
          : { opacity:0.25, transform:variant === 'lift' ? 'translateY(18px)' : 'translateY(8px)' }
        const animation = target.animate([start,{}], {
          duration:360, delay:Math.min(300,(delay+i*step)*1000), fill:'backwards', easing:'ease-out',
        })
        animations.add(animation)
        animation.onfinish = () => animations.delete(animation)
      })
    }, {threshold: Math.min(amount,0.15)})
    observer.observe(node)
    return () => {
      observer.disconnect()
      animations.forEach(animation => animation.cancel())
    }
  }, [variant,delay,step,amount,repeat,as])
  return createElement(as,{ref,className},children)
}
