import * as React from 'react';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

const OPCIONES_FORMATO = [
    { value: '', label: 'Todos los géneros' },
    { value: 'recomendacion', label: 'Recomendación' },
    { value: 'noticia', label: 'Noticia' },
    { value: 'reflexion', label: 'Reflexión' },
    { value: 'favoritos', label: 'Favoritos' },
];

// opciones, nombre e id permiten reusarlo en Vivir & Convivir (categorías y formatos propios).
export default function FiltroFormatoNota({
    formatoNota,
    setFormatoNota,
    opciones = OPCIONES_FORMATO,
    nombre = 'Género',
    id = 'formato-nota',
}) {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = (value) => {
        setAnchorEl(null);
        if (typeof value === 'string') setFormatoNota(value);
    };

    const labelActual = (formatoNota && opciones.find(op => op.value === formatoNota)?.label) || nombre;

    return (
        <div>
            <Button
                id={`${id}-button`}
                aria-controls={open ? `${id}-menu` : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                onClick={handleClick}
                variant="outlined"
                sx={{
                    backgroundColor: formatoNota ? '#1976d2' : '#fff',
                    color: formatoNota ? '#fff' : '#222',
                    borderColor: formatoNota ? '#1976d2' : '#bdbdbd',
                    fontWeight: 'bold',
                    fontSize: '0.8750rem',
                    borderRadius: '0.75rem',
                    paddingLeft: '0.75rem',
                    paddingRight: '0.75rem',
                    paddingTop: '0.3rem',
                    paddingBottom: '0.3rem',
                    minWidth: 0,
                    textTransform: 'none',
                    boxShadow: 'none',
                    '&:hover': {
                        backgroundColor: formatoNota ? '#1565c0' : '#fff',
                        color: formatoNota ? '#fff' : '#222',
                        borderColor: formatoNota ? '#1565c0' : '#bdbdbd',
                        filter: 'brightness(0.95)',
                    }
                }}
            >
                {labelActual}
                <ArrowDropDownIcon sx={{ ml: 0.25 }} />
            </Button>
            <Menu
                id={`${id}-menu`}
                anchorEl={anchorEl}
                open={open}
                onClose={() => handleClose()}
                MenuListProps={{
                    'aria-labelledby': `${id}-button`,
                }}
            >
                {opciones.map(op => (
                    <MenuItem
                        key={op.value}
                        selected={formatoNota === op.value}
                        onClick={() => handleClose(op.value)}
                    >
                        {op.label}
                    </MenuItem>
                ))}
            </Menu>
        </div>
    );
}
