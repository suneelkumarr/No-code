// Additional UI Component Renderers

import React from 'react';
import { CanvasComponent, ComponentProps } from '../../types';
import { ComponentRenderer } from './index';

// Select/Dropdown Component
export class SelectRenderer implements ComponentRenderer {
  type = 'select';
  description = 'Dropdown selection component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      placeholder = 'Select an option...', 
      options = ['Option 1', 'Option 2', 'Option 3'],
      value = '',
      disabled = false,
      className = ''
    } = props;

    return (
      <div className={`relative ${className}`}>
        <select
          id={component.id}
          value={String(value)}
          disabled={disabled}
          className={`
            w-full px-3 py-2 border border-neutral-300 rounded-lg
            focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
            ${disabled ? 'bg-neutral-100 cursor-not-allowed' : 'bg-white'}
            appearance-none
          `}
          style={{
            position: 'absolute',
            left: component.x,
            top: component.y,
            width: component.width,
            height: component.height,
            zIndex: component.zIndex,
            ...props.style
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <option value="">{placeholder}</option>
          {options.map((option, index) => (
            <option key={index} value={option}>{option}</option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    );
  }
}

// Checkbox Component
export class CheckboxRenderer implements ComponentRenderer {
  type = 'checkbox';
  description = 'Checkbox input component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      label = 'Checkbox', 
      checked = false, 
      disabled = false,
      className = ''
    } = props;

    return (
      <label
        id={component.id}
        className={`
          flex items-center space-x-2 cursor-pointer
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${className}
        `}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          className="w-4 h-4 text-primary-500 border border-neutral-300 rounded focus:ring-primary-500 focus:ring-2"
        />
        <span className="text-sm text-text-primary">{label}</span>
      </label>
    );
  }
}

// Radio Button Component
export class RadioRenderer implements ComponentRenderer {
  type = 'radio';
  description = 'Radio button group component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      label = 'Radio Option', 
      name = 'radio-group',
      value = '',
      selected = '',
      disabled = false,
      className = ''
    } = props;

    return (
      <label
        id={component.id}
        className={`
          flex items-center space-x-2 cursor-pointer
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${className}
        `}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="radio"
          name={name}
          value={String(value)}
          checked={selected === value}
          disabled={disabled}
          className="w-4 h-4 text-primary-500 border border-neutral-300 focus:ring-primary-500 focus:ring-2"
        />
        <span className="text-sm text-text-primary">{label}</span>
      </label>
    );
  }
}

// Switch/Toggle Component
export class SwitchRenderer implements ComponentRenderer {
  type = 'switch';
  description = 'Toggle switch component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      label = 'Toggle Switch', 
      checked = false, 
      disabled = false,
      className = ''
    } = props;

    return (
      <label
        id={component.id}
        className={`
          flex items-center space-x-3 cursor-pointer
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${className}
        `}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`
          relative inline-flex h-6 w-11 items-center rounded-full transition-colors
          ${checked ? 'bg-primary-500' : 'bg-neutral-200'}
          ${disabled ? 'opacity-50' : ''}
        `}>
          <span className={`
            inline-block h-4 w-4 transform rounded-full bg-white transition-transform
            ${checked ? 'translate-x-6' : 'translate-x-1'}
          `} />
        </div>
        <span className="text-sm text-text-primary">{label}</span>
      </label>
    );
  }
}

// Slider Component
export class SliderRenderer implements ComponentRenderer {
  type = 'slider';
  description = 'Range slider component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      min = 0, 
      max = 100, 
      value = 50, 
      step = 1,
      disabled = false,
      showValue = true,
      className = ''
    } = props;

    return (
      <div
        id={component.id}
        className={`${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {showValue && (
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-text-secondary">{min}</span>
            <span className="text-sm font-medium text-text-primary">{value}</span>
            <span className="text-sm text-text-secondary">{max}</span>
          </div>
        )}
        <div className="relative">
          <input
            type="range"
            min={min}
            max={max}
            value={String(value)}
            step={step}
            disabled={disabled}
            className={`
              w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer
              slider-thumb:appearance-none slider-thumb:h-4 slider-thumb:w-4
              slider-thumb:rounded-full slider-thumb:bg-primary-500
              focus:outline-none focus:ring-2 focus:ring-primary-500
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          />
        </div>
      </div>
    );
  }
}

// Modal/Dialog Component
export class ModalRenderer implements ComponentRenderer {
  type = 'modal';
  description = 'Modal dialog component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      title = 'Modal Title', 
      isOpen = true,
      size = 'md',
      className = ''
    } = props;

    const sizeClasses = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-2xl'
    };

    if (!isOpen) return null;

    return (
      <div
        id={component.id}
        className={`fixed inset-0 z-50 flex items-center justify-center ${className}`}
        style={{
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black bg-opacity-50" />
        
        {/* Modal */}
        <div className={`
          relative bg-white rounded-lg shadow-xl
          ${sizeClasses[size as keyof typeof sizeClasses] || sizeClasses.md}
          w-full mx-4
        `}>
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
              <button className="text-neutral-400 hover:text-neutral-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="text-text-secondary">
              Modal content goes here...
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button className="px-4 py-2 text-text-secondary hover:text-text-primary transition-colors">
                Cancel
              </button>
              <button className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors">
                Confirm
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

// Table Component
export class TableRenderer implements ComponentRenderer {
  type = 'table';
  description = 'Data table component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      headers = ['Column 1', 'Column 2', 'Column 3'],
      rows = [['Data 1', 'Data 2', 'Data 3'], ['Data 4', 'Data 5', 'Data 6']],
      className = ''
    } = props;

    return (
      <div
        id={component.id}
        className={`bg-white border border-neutral-200 rounded-lg overflow-hidden ${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-auto h-full">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                {headers.map((header, index) => (
                  <th key={index} className="px-4 py-3 text-left text-sm font-medium text-text-primary">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-neutral-50">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-3 text-sm text-text-secondary">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
}

// Chart Component
export class ChartRenderer implements ComponentRenderer {
  type = 'chart';
  description = 'Data visualization chart';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      chartType = 'bar',
      title = 'Chart Title',
      data = [65, 59, 80, 81, 56, 55, 40],
      labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
      className = ''
    } = props;

    return (
      <div
        id={component.id}
        className={`bg-white border border-neutral-200 rounded-lg p-4 ${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h4 className="text-sm font-medium text-text-primary mb-3">{title}</h4>
        <div className="h-40 flex items-center justify-center">
          <div className="text-center">
            <svg className="w-16 h-16 text-neutral-300 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <div className="text-xs text-text-secondary">{chartType.toUpperCase()} Chart</div>
            <div className="text-xs text-neutral-400 mt-1">Data: {data.length} points</div>
          </div>
        </div>
      </div>
    );
  }
}

// Container Layout Component
export class ContainerRenderer implements ComponentRenderer {
  type = 'container';
  description = 'Layout container component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      padding = 'default',
      backgroundColor = 'transparent',
      borderRadius = 0,
      className = ''
    } = props;

    const paddingClasses = {
      none: 'p-0',
      sm: 'p-2',
      default: 'p-4',
      lg: 'p-6'
    };

    return (
      <div
        id={component.id}
        className={`
          border-2 border-dashed border-neutral-300
          ${paddingClasses[padding as keyof typeof paddingClasses] || paddingClasses.default}
          ${className}
        `}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          backgroundColor: backgroundColor,
          borderRadius: borderRadius,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-xs text-neutral-400 text-center">
          Drop components here
        </div>
      </div>
    );
  }
}

// Badge Component
export class BadgeRenderer implements ComponentRenderer {
  type = 'badge';
  description = 'Status badge component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      text = 'Badge',
      variant = 'default',
      className = ''
    } = props;

    const variantClasses = {
      default: 'bg-neutral-100 text-neutral-800',
      primary: 'bg-primary-100 text-primary-800',
      success: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      error: 'bg-red-100 text-red-800'
    };

    return (
      <span
        id={component.id}
        className={`
          inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
          ${variantClasses[variant as keyof typeof variantClasses] || variantClasses.default}
          ${className}
        `}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {text}
      </span>
    );
  }
}

// Progress Bar Component
export class ProgressRenderer implements ComponentRenderer {
  type = 'progress';
  description = 'Progress indicator component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      value = 50,
      max = 100,
      showLabel = true,
      color = 'primary',
      className = ''
    } = props;

    const percentage = Math.min(Math.max((Number(value) / max) * 100, 0), 100);

    const colorClasses = {
      primary: 'bg-primary-500',
      success: 'bg-green-500',
      warning: 'bg-yellow-500',
      error: 'bg-red-500'
    };

    return (
      <div
        id={component.id}
        className={`${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {showLabel && (
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-text-secondary">Progress</span>
            <span className="text-sm font-medium text-text-primary">{percentage.toFixed(0)}%</span>
          </div>
        )}
        <div className="w-full bg-neutral-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${colorClasses[color as keyof typeof colorClasses] || colorClasses.primary}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }
}

export const uiComponentRenderers = {
  // Layout components
  container: new ContainerRenderer(),
  
  // Form components
  select: new SelectRenderer(),
  checkbox: new CheckboxRenderer(),
  radio: new RadioRenderer(),
  switch: new SwitchRenderer(),
  slider: new SliderRenderer(),
  
  // Display components
  badge: new BadgeRenderer(),
  progress: new ProgressRenderer(),
  table: new TableRenderer(),
  chart: new ChartRenderer(),
  
  // Modal
  modal: new ModalRenderer()
};