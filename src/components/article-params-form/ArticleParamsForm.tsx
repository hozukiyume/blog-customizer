import { FormEvent, useState, useRef, useEffect } from 'react';
import clsx from 'clsx';

import { ArrowButton } from 'src/ui/arrow-button';
import { Button } from 'src/ui/button';
import { RadioGroup } from 'src/ui/radio-group';
import { Select } from 'src/ui/select';
import { Separator } from 'src/ui/separator';
import { Text } from 'src/ui/text';

import styles from './ArticleParamsForm.module.scss';

import {
	OptionType,
	fontFamilyOptions,
	fontColors,
	backgroundColors,
	contentWidthArr,
	fontSizeOptions,
	defaultArticleState,
	ArticleStateType,
} from '../../constants/articleProps';

// хук для закрытия по клику вне элемента и по Escape
type UseCloseOnOutsideClickOrEsc = {
	isFormOpen: boolean; // флаг, открыт ли элемент (например, модальное окно или форма)
	onClose?: () => void; // колбэк, вызываемый при закрытии
	formRef: React.RefObject<HTMLElement>; // ссылка на DOM-элемент, вне которого отслеживаем клик
};

const useCloseOnOutsideClickOrEsc = ({
	isFormOpen,
	formRef,
	onClose,
}: UseCloseOnOutsideClickOrEsc) => {
	useEffect(() => {
		if (!isFormOpen) {
			// если элемент закрыт, обработчики не нужны
			return;
		}

		const handleClick = (event: MouseEvent) => {
			// если клик был вне элемента — вызываем onClose
			if (
				formRef.current &&
				event.target instanceof Node &&
				!formRef.current?.contains(event.target)
			) {
				onClose?.();
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			// закрытие по нажатию Escape
			if (event.key === 'Escape') {
				onClose?.();
			}
		};

		// добавляем обработчики
		window.addEventListener('mousedown', handleClick);
		window.addEventListener('keydown', handleKeyDown);

		// убираем обработчики при размонтировании или изменении зависимостей
		return () => {
			window.removeEventListener('mousedown', handleClick);
			window.removeEventListener('keydown', handleKeyDown);
		};
	}, [isFormOpen, formRef, onClose]);
};

type ArticleParamsFormProps = {
	articleState: ArticleStateType;
	setArticleState: (value: ArticleStateType) => void;
};

export const ArticleParamsForm = ({
	articleState,
	setArticleState,
}: ArticleParamsFormProps) => {
	// состояние открытия/закрытия сайдбара
	const [isFormOpen, setIsFormOpen] = useState(false);

	// Ref для определения клика вне сайдбара
	const sidebarRef = useRef<HTMLDivElement>(null);

	// открытие/закрытие сайдбара при нажатии на стрелочку
	const handleToggle = () => {
		setIsFormOpen(!isFormOpen);
	};

	// хук для закрытия сайдбара при клике вне его и по Escape
	useCloseOnOutsideClickOrEsc({
		isFormOpen: isFormOpen,
		formRef: sidebarRef,
		onClose: () => setIsFormOpen(false),
	});

	// состояние формы - изменяется сразу, но не применяется до нажатия на 'применить'
	const [formState, setFormState] = useState<ArticleStateType>(articleState);

	// изменение полей формы
	const handleChange = (key: keyof ArticleStateType, value: OptionType) => {
		setFormState((prev) => ({
			...prev,
			[key]: value,
		}));
	};

	// применение настроек полей формы при нажатии на 'применить'
	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		setArticleState(formState);
	};

	// сброс настроек полей формы при нажатии на 'сбросить'
	const handleReset = (e: FormEvent) => {
		e.preventDefault();
		setFormState(defaultArticleState);
		setArticleState(defaultArticleState);
	};

	return (
		<>
			<ArrowButton isOpen={isFormOpen} onClick={handleToggle} />
			<aside
				ref={sidebarRef}
				className={clsx(styles.container, {
					[styles.container_open]: isFormOpen,
				})}>
				<form
					className={styles.form}
					onSubmit={handleSubmit}
					onReset={handleReset}>
					<Text size={31} weight={800} uppercase={true}>
						Задайте параметры
					</Text>

					<Select
						title='Шрифт'
						options={fontFamilyOptions}
						selected={formState.fontFamilyOption}
						onChange={(option) => handleChange('fontFamilyOption', option)}
					/>

					<RadioGroup
						title='Размер шрифта'
						name='font-size'
						options={fontSizeOptions}
						selected={formState.fontSizeOption}
						onChange={(option) => handleChange('fontSizeOption', option)}
					/>

					<Select
						title='Цвет шрифта'
						options={fontColors}
						selected={formState.fontColor}
						onChange={(option) => handleChange('fontColor', option)}
					/>

					<Separator />

					<Select
						title='Цвет фона'
						options={backgroundColors}
						selected={formState.backgroundColor}
						onChange={(option) => handleChange('backgroundColor', option)}
					/>

					<Select
						title='Ширина контента'
						options={contentWidthArr}
						selected={formState.contentWidth}
						onChange={(option) => handleChange('contentWidth', option)}
					/>

					<div className={styles.bottomContainer}>
						<Button title='Сбросить' htmlType='reset' type='clear' />
						<Button title='Применить' htmlType='submit' type='apply' />
					</div>
				</form>
			</aside>
		</>
	);
};
