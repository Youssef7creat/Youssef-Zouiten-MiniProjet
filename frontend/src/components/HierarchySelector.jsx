import { useEffect, useState } from 'react'
import { getDepartments, getBranches, getLevels, getYears } from '../services/api'

/**
 * Cascading hierarchy selector: Département → Branche → Niveau → [Année]
 *
 * Props:
 *   value          — current selected id (year id or level id depending on depth)
 *   onChange(id)   — called with the selected id
 *   onFullSelect(data) — called with { department_id, branch_id, level_id, year_id }
 *   depth          — 'year' (default) or 'level'
 *   required       — boolean
 *   disabled       — boolean
 */
export default function HierarchySelector({ value, onChange, onFullSelect, depth = 'year', required = false, disabled = false }) {
    const [departments, setDepartments] = useState([])
    const [branches, setBranches] = useState([])
    const [levels, setLevels] = useState([])
    const [years, setYears] = useState([])

    const [selectedDept, setSelectedDept] = useState('')
    const [selectedBranch, setSelectedBranch] = useState('')
    const [selectedLevel, setSelectedLevel] = useState('')
    const [selectedYear, setSelectedYear] = useState('')

    // Load departments once
    useEffect(() => {
        getDepartments().then(setDepartments)
    }, [])

    // When value prop resets externally (new form)
    useEffect(() => {
        if (!value) {
            setSelectedDept('')
            setSelectedBranch('')
            setSelectedLevel('')
            setSelectedYear('')
            setBranches([])
            setLevels([])
            setYears([])
        }
    }, [value])

    const triggerFull = (dept, branch, level, year) => {
        if (onFullSelect) {
            onFullSelect({ department_id: dept, branch_id: branch, level_id: level, academic_year_id: year })
        }
    }

    const handleDept = async (deptId) => {
        setSelectedDept(deptId)
        setSelectedBranch('')
        setSelectedLevel('')
        setSelectedYear('')
        setBranches([])
        setLevels([])
        setYears([])
        onChange('')
        triggerFull(deptId, '', '', '')
        if (deptId) {
            const data = await getBranches(deptId)
            setBranches(data)
        }
    }

    const handleBranch = async (branchId) => {
        setSelectedBranch(branchId)
        setSelectedLevel('')
        setSelectedYear('')
        setLevels([])
        setYears([])
        onChange('')
        triggerFull(selectedDept, branchId, '', '')
        if (branchId) {
            const data = await getLevels(branchId)
            setLevels(data)
        }
    }

    const handleLevel = async (levelId) => {
        setSelectedLevel(levelId)
        setSelectedYear('')
        setYears([])
        
        if (depth === 'level') {
            onChange(levelId)
            triggerFull(selectedDept, selectedBranch, levelId, '')
        } else {
            onChange('')
            triggerFull(selectedDept, selectedBranch, levelId, '')
            if (levelId) {
                const data = await getYears(levelId)
                setYears(data)
            }
        }
    }

    const handleYear = (yearId) => {
        setSelectedYear(yearId)
        onChange(yearId)
        triggerFull(selectedDept, selectedBranch, selectedLevel, yearId)
    }

    const selectCls = 'input-field'

    return (
        <div className="space-y-3">
            {/* Step 1 — Département */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                    Département {required && <span className="text-red-500">*</span>}
                </label>
                <select
                    className={selectCls}
                    value={selectedDept}
                    onChange={e => handleDept(e.target.value)}
                    required={required}
                    disabled={disabled}
                >
                    <option value="">— Choisir un département —</option>
                    {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}{d.code ? ` (${d.code})` : ''}</option>
                    ))}
                </select>
            </div>

            {/* Step 2 — Branche */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Branche {required && <span className="text-red-500">*</span>}</label>
                <select
                    className={selectCls}
                    value={selectedBranch}
                    onChange={e => handleBranch(e.target.value)}
                    required={required}
                    disabled={disabled || !selectedDept}
                >
                    <option value="">— Choisir une branche —</option>
                    {branches.map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                </select>
            </div>

            {/* Step 3 — Niveau */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Niveau {required && <span className="text-red-500">*</span>}</label>
                <select
                    className={selectCls}
                    value={selectedLevel}
                    onChange={e => handleLevel(e.target.value)}
                    required={required}
                    disabled={disabled || !selectedBranch}
                >
                    <option value="">— Licence ou Master —</option>
                    {levels.map(l => (
                        <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                </select>
            </div>

            {/* Step 4 — Année (Hidden if depth === 'level') */}
            {depth === 'year' && (
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Année {required && <span className="text-red-500">*</span>}</label>
                    <select
                        className={selectCls}
                        value={selectedYear}
                        onChange={e => handleYear(e.target.value)}
                        required={required}
                        disabled={disabled || !selectedLevel}
                    >
                        <option value="">— L1 / L2 / L3 / M1 / M2 —</option>
                        {years.map(y => (
                            <option key={y.id} value={y.id}>{y.name}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    )
}
